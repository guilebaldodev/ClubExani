import { notFound } from "next/navigation"
import Simulador from "@/models/Simulador"
import Pregunta from "@/models/Pregunta"
import { areas, esAdmin } from "./datos"
import { activo } from "./banco-plan"
import Importador from "./Importador"

export default async function Layout({children}: {children: React.ReactNode}) {
  if (!(await esAdmin())) notFound()
  const simuladores = await Simulador.find({}, "titulo examen").sort("examen titulo")
  const cuentas = await Pregunta.aggregate([
    { $match: activo }, { $unwind: "$simuladores" }, { $group: { _id: "$simuladores", n: { $sum: 1 } } }
  ])
  const total = new Map<string, number>(cuentas.map(c => [String(c._id), c.n]))
  return <Importador destinos={simuladores.map(s => ({
    id: String(s._id), titulo: s.titulo, examen: s.examen, areas: areas(s.examen),
    cantidad: total.get(String(s._id)) ?? 0
  }))}>{children}</Importador>
}

