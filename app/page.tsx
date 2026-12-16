import LandingPageClient from "./LandingPageClient";
import { obtenerGuiasPublicas, obtenerSimuladoresPublicos, obtenerPaquetesPublicos } from "./utils/catalogoPublico";
import { metadataPagina, SITE_DESCRIPTION } from "./utils/seo";
import { datosSitio } from "./utils/datosEstructurados";
import JsonLd from "./ui/JsonLd";

export const dynamic = "force-dynamic";
export const metadata = metadataPagina({ title: "Simuladores de examen y guías de estudio", description: SITE_DESCRIPTION, path: "/" });

export default async function Page() {
  const [guias, simuladores, paquetes] = await Promise.all([
    obtenerGuiasPublicas(), obtenerSimuladoresPublicos(), obtenerPaquetesPublicos(),
  ]);
  return <><JsonLd data={datosSitio} /><LandingPageClient {...{ guias, simuladores, paquetes }} /></>;
}
