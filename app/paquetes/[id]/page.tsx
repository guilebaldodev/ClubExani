import type { Metadata } from "next";
import { metadataPagina, descripcionProducto } from "@/app/utils/seo";
import { datosProducto, migas } from "@/app/utils/datosEstructurados";
import JsonLd from "@/app/ui/JsonLd";
import { cache } from "react";
import { isValidObjectId } from "mongoose";
import { notFound, permanentRedirect } from "next/navigation";

import { connectDB } from "@/app/utils/mongoose";
import Paquete from "@/models/Paquete";
import Simulador from "@/models/Simulador";

import Header from "@/app/ui/landingPage/LandingHeader";
import Footer from "@/app/ui/landingPage/Footer";

import PaqueteDetalle, {
  type PaqueteDetalleData,
} from "@/app/panel-de-control/paquetes/PaqueteDetalle";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

const obtenerPaquete = cache(
  async (id: string): Promise<PaqueteDetalleData | null> => {
    await connectDB();

    let paquete = await Paquete.findOne({
      slug: id,
      activo: true,
    })
      .populate({
        path: "simuladores",
        model: Simulador,
        select: "_id titulo slug imagen totalPreguntas tiempo activo",
      })
      .lean();

    // Compatibilidad con enlaces antiguos mediante ID
    if (!paquete && isValidObjectId(id)) {
      paquete = await Paquete.findOne({
        _id: id,
        activo: true,
      })
        .populate({
          path: "simuladores",
          model: Simulador,
          select: "_id titulo slug imagen totalPreguntas tiempo activo",
        })
        .lean();
    }

    if (!paquete) {
      return null;
    }

    const data = JSON.parse(JSON.stringify(paquete));

    if (
      !Array.isArray(data.simuladores) ||
      data.simuladores.length === 0 ||
      data.simuladores.some(
        (sim: { activo?: boolean }) => sim.activo !== true
      )
    ) {
      return null;
    }

    return data as PaqueteDetalleData;
  }
);

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const paquete = await obtenerPaquete(id);

  if (!paquete) {
    return {
      title: "Paquete no encontrado",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  return metadataPagina({ title: paquete.titulo, description: seoProducto(paquete), path: `/paquetes/${paquete.slug}`, image: paquete.imagen });
}

function seoProducto(paquete: PaqueteDetalleData) {
  return descripcionProducto(paquete.titulo, paquete.descripcion, `${paquete.totalPreguntas ?? 0} reactivos de práctica para ${paquete.examen}.`);
}

export default async function PaquetePage({
  params,
}: PageProps) {
  const { id } = await params;

  const paquete = await obtenerPaquete(id);

  if (!paquete) {
    notFound();
  }

  // Redirigir los enlaces antiguos hacia el slug
  if (paquete.slug && id !== paquete.slug) {
    permanentRedirect(`/paquetes/${paquete.slug}`);
  }

  return (
    <>
      <JsonLd data={[datosProducto(paquete, `/paquetes/${paquete.slug}`, seoProducto(paquete)), migas(`/paquetes/${paquete.slug}`, { name: "Simuladores", path: "/simuladores" }, paquete.titulo)]} />
      <Header />

      <PaqueteDetalle paquete={paquete} />

      <Footer />
    </>
  );
}