import type { Metadata } from "next";
import { metadataPagina, descripcionProducto } from "@/app/utils/seo";
import { datosProducto, migas } from "@/app/utils/datosEstructurados";
import JsonLd from "@/app/ui/JsonLd";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";
import mongoose from "mongoose";

import { connectDB } from "@/app/utils/mongoose";
import Simulador from "@/models/Simulador";
import Guia from "@/models/Guia";

import Header from "@/app/ui/landingPage/LandingHeader";
import Footer from "@/app/ui/landingPage/Footer";

import SimuladorDetalle, {
  type SimuladorDetalleData,
} from "@/app/panel-de-control/simuladores/SimuladorDetalle";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ id: string }>;
};

type SimuladorRow = Omit<SimuladorDetalleData, "_id" | "guias"> & { _id: mongoose.Types.ObjectId };

const getSimulador = cache(
  async (id: string): Promise<SimuladorDetalleData | null> => {
    await connectDB();

    let simulador = await Simulador.findOne({
      slug: id,
      activo: true,
    }).select("titulo slug categoria examen imagen totalPreguntas tiempo uso_justo tipo descripcion precio precio_descuento cuadros_informativos incluye secciones_html mostrar_guias preguntas_frecuentes").lean<SimuladorRow | null>();

    // Compatibilidad con enlaces anteriores que utilizan el ID.
    if (!simulador && mongoose.isValidObjectId(id)) {
      simulador = await Simulador.findOne({
        _id: id,
        activo: true,
      }).select("titulo slug categoria examen imagen totalPreguntas tiempo uso_justo tipo descripcion precio precio_descuento cuadros_informativos incluye secciones_html mostrar_guias preguntas_frecuentes").lean<SimuladorRow | null>();
    }

    if (!simulador) return null;

    const guias = simulador.mostrar_guias
      ? await Guia.find({
          simuladores: simulador._id,
          activo: true,
        })
          .select("_id titulo slug imagen paginas")
          .sort({ createdAt: -1 })
          .lean()
      : [];

    return JSON.parse(
      JSON.stringify({
        ...simulador,
        guias,
      })
    ) as SimuladorDetalleData;
  }
);

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;

  const simulador = await getSimulador(id);

  if (!simulador) {
    return {
      title: "Simulador no disponible",
      description:
        "El simulador no existe o no está disponible.",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  return metadataPagina({ title: simulador.titulo, description: seoProducto(simulador), path: `/simuladores/${simulador.slug}`, image: simulador.imagen });
}

function seoProducto(simulador: SimuladorDetalleData) {
  return descripcionProducto(simulador.titulo, simulador.descripcion, `${simulador.totalPreguntas ?? 0} reactivos de práctica para ${simulador.examen}.`);
}

export default async function Page({
  params,
}: PageProps) {
  const { id } = await params;

  const simulador = await getSimulador(id);

  if (!simulador) {
    notFound();
  }

  // Redirigir los enlaces antiguos a la URL definitiva.
  if (simulador.slug && id !== simulador.slug) {
    permanentRedirect(
      `/simuladores/${simulador.slug}`
    );
  }

  return (
    <>
      <JsonLd data={[datosProducto(simulador, `/simuladores/${simulador.slug}`, seoProducto(simulador), simulador.tipo === "Diagnostico"), migas(`/simuladores/${simulador.slug}`, { name: "Simuladores", path: "/simuladores" }, simulador.titulo)]} />
      <Header />

      <SimuladorDetalle simulador={simulador} />

      <Footer />
    </>
  );
}