import SimuladoresClient from "./SimuladorClient";
import { ORDEN_EXAMENES } from "@/consts/catalogoOrden";
import { obtenerSimuladoresPublicos, obtenerPaquetesPublicos } from "../utils/catalogoPublico";
import { metadataPagina } from "../utils/seo";

export const dynamic = "force-dynamic";
export const metadata = metadataPagina({
  title: "Simuladores de examen en línea",
  description: "Explora simuladores y paquetes para EXANI-III, ACREDITA-BACH NEM y EXACER COLBACH. Filtra por examen y empieza a practicar.",
  path: "/simuladores",
});

export default async function Page({ searchParams }: { searchParams: Promise<{ examen?: string | string[] }> }) {
  const [{ examen }, simuladores, paquetes] = await Promise.all([searchParams, obtenerSimuladoresPublicos(), obtenerPaquetesPublicos()]);
  const filtroInicial = typeof examen === "string" && ORDEN_EXAMENES.includes(examen) ? examen : "Todos";
  const productos = [
    ...simuladores.map(p => ({ ...p, tipoProducto: "simulador" as const })),
    ...paquetes.map(p => ({ ...p, tipoProducto: "paquete" as const })),
  ];
  return <SimuladoresClient productos={productos} filtroInicial={filtroInicial} />;
}
