import type { Metadata } from "next";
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
      title: "Paquete no encontrado | Simulandum",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const titulo = `${paquete.titulo} | Simulandum`;

  const descripcion = `Prepárate para tu examen con ${paquete.titulo}. Accede a ${paquete.totalPreguntas ?? 0} reactivos de práctica, respuestas explicadas y reportes de resultados.`;

  const url = `https://www.simulandum.com/paquetes/${paquete.slug}`;

  return {
    title: titulo,
    description: descripcion,

    alternates: {
      canonical: url,
    },

    openGraph: {
      title: titulo,
      description: descripcion,
      url,
      type: "website",
      images: [
        {
          url: paquete.imagen,
          alt: paquete.titulo,
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      title: titulo,
      description: descripcion,
      images: [paquete.imagen],
    },
  };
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
      <Header />

      <PaqueteDetalle paquete={paquete} />

      <Footer />
    </>
  );
}