import { cache } from "react";
import { connectDB } from "@/app/utils/mongoose";
import Simulador from "@/models/Simulador";
import Guia from "@/models/Guia";
import Paquete from "@/models/Paquete";

type Base = {
  _id: string; slug: string; titulo: string; examen: string;
  categoria: string; imagen: string; precio: number; precio_descuento: number | null;
};
export type SimuladorPublico = Base & { tipo: string; totalPreguntas: number; tiempo: number };
export type GuiaPublica = Base & { paginas: number };
export type PaquetePublico = Base & {
  totalPreguntas: number;
  simuladores: { _id: string; titulo: string; slug: string; imagen: string; totalPreguntas: number; activo: boolean }[];
};

const campos = "_id titulo slug examen categoria imagen precio precio_descuento";
const serializar = <T,>(data: unknown): T => JSON.parse(JSON.stringify(data));

export const obtenerSimuladoresPublicos = cache(async () => {
  await connectDB();
  const rows = await Simulador.find({ activo: true })
    .select(`${campos} tipo totalPreguntas tiempo uso_justo`)
    .sort({ examen: 1, createdAt: -1 }).lean();
  return serializar<SimuladorPublico[]>(rows);
});

export const obtenerGuiasPublicas = cache(async () => {
  await connectDB();
  const rows = await Guia.find({ activo: true })
    .select(`${campos} paginas`)
    .sort({ examen: 1, createdAt: -1 }).lean();
  return serializar<GuiaPublica[]>(rows);
});

export const obtenerPaquetesPublicos = cache(async () => {
  await connectDB();
  const rows = await Paquete.find({ activo: true })
    .select(`${campos} totalPreguntas simuladores`)
    .populate({ path: "simuladores", model: Simulador, select: "_id titulo slug imagen totalPreguntas tiempo activo" })
    .sort({ examen: 1, createdAt: -1 }).lean();
  return serializar<PaquetePublico[]>(rows.filter(p =>
    p.slug && p.simuladores?.length > 0 && p.simuladores.every((s: any) => s?.activo === true)
  ));
});
