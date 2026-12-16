import type { Metadata } from "next";
import { cache } from "react";
import { metadataPagina, descripcionProducto } from "@/app/utils/seo";
import { datosProducto, migas } from "@/app/utils/datosEstructurados";
import JsonLd from "@/app/ui/JsonLd";
import Header from "@/app/ui/landingPage/LandingHeader";
import Footer from "@/app/ui/landingPage/Footer";

import GuiaDetalle, {
  type GuiaDetalleData,
} from "@/app/ui/guias/GuiaDetalle";

import { connectDB } from "@/app/utils/mongoose";
import Guia from "@/models/Guia";
import "@/models/Simulador";

import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{
    slug: string;
  }>;
};

const obtenerGuia = cache(async (slug: string): Promise<GuiaDetalleData | null> => {
  await connectDB();

  const guia = await Guia.findOne({
    slug,
    activo: true,
  })
    .select(
      "titulo slug categoria examen imagen paginas descripcion_corta precio precio_descuento diagnostico cuadros_informativos incluye secciones_html mostrar_simuladores simuladores preguntas_frecuentes"
    )
    .populate(
      "diagnostico.simulador",
      "_id titulo totalPreguntas"
    )
    .populate(
      "simuladores",
      "_id titulo slug activo imagen totalPreguntas"
    )
    .lean();

  return guia ? JSON.parse(JSON.stringify(guia)) as GuiaDetalleData : null;
});

function seoGuia(guia: GuiaDetalleData) {
  return descripcionProducto(guia.titulo, guia.descripcion_corta, `Guía de estudio de ${guia.paginas} páginas para ${guia.examen}.`);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const guia = await obtenerGuia((await params).slug);
  if (!guia) return { title: "Guía no disponible", robots: { index: false, follow: false } };
  return metadataPagina({ title: guia.titulo, description: seoGuia(guia), path: `/guias/${guia.slug}`, image: guia.imagen });
}

export default async function Page({ params }: Props) {
  const guiaData = await obtenerGuia((await params).slug);
  if (!guiaData) notFound();
  const path = `/guias/${guiaData.slug}`;
  return (
    <>
      <JsonLd data={[datosProducto(guiaData, path, seoGuia(guiaData)), migas(path, { name: "Guías", path: "/guias" }, guiaData.titulo)]} />
      <Header />

      <GuiaDetalle guia={guiaData} />

      <Footer />
    </>
  );
}