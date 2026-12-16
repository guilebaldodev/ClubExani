import GuiasClient from "./GuiasClient";
import { ORDEN_EXAMENES } from "@/consts/catalogoOrden";
import { obtenerGuiasPublicas } from "../utils/catalogoPublico";
import { metadataPagina } from "../utils/seo";

export const dynamic = "force-dynamic";
export const metadata = metadataPagina({
  title: "Guías de estudio en PDF",
  description: "Explora guías de estudio para EXANI-III, ACREDITA-BACH NEM y EXACER COLBACH, con ejercicios y materiales de preparación.",
  path: "/guias",
});

export default async function Page({ searchParams }: { searchParams: Promise<{ examen?: string | string[] }> }) {
  const [{ examen }, guias] = await Promise.all([searchParams, obtenerGuiasPublicas()]);
  const filtroInicial = typeof examen === "string" && ORDEN_EXAMENES.includes(examen) ? examen : "Todos";
  return <GuiasClient guias={guias} filtroInicial={filtroInicial} />;
}
