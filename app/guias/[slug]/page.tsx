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

export default async function Page({ params }: Props) {

  const { slug } = await params;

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
      "_id titulo imagen totalPreguntas"
    )
    .lean();

  if (!guia) {
    notFound();
  }

  const guiaData: GuiaDetalleData = JSON.parse(
    JSON.stringify(guia)
  );

  return (
    <>
      <Header />

      <GuiaDetalle guia={guiaData} />

      <Footer />
    </>
  );
}