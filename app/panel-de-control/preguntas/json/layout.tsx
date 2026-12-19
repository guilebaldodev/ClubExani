import { notFound } from "next/navigation"
import Simulador from "@/models/Simulador"
import Pregunta from "@/models/Pregunta"
import { areas, esAdmin } from "./datos"
import { activo, revision } from "./banco-plan"
import Importador from "./Importador"

export default async function Layout({children}: {children: React.ReactNode}) {
  if (!(await esAdmin())) notFound()
  const simuladores = await Simulador.find({}, "titulo examen").sort("examen titulo")
  const cuentas = await Pregunta.aggregate([
    { $match: activo }, { $unwind: "$simuladores" }, { $group: { _id: "$simuladores", ids: { $push: "$_id" } } }
  ])
  const total = new Map<string, unknown[]>(cuentas.map(c => [String(c._id), c.ids]))
  return <Importador destinos={simuladores.map(s => ({
    id: String(s._id), titulo: s.titulo, examen: s.examen, areas: areas(s.examen),
    cantidad: total.get(String(s._id))?.length ?? 0, revision: revision(total.get(String(s._id)) ?? [])
  }))}>{children}</Importador>
}

