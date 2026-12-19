import mongoose from "mongoose"
import { NextResponse } from "next/server"
import Pregunta from "@/models/Pregunta"
import Simulador from "@/models/Simulador"
import { esAdmin } from "@/app/panel-de-control/preguntas/json/datos"
import { activo, Conflicto, idValido, seleccion } from "@/app/panel-de-control/preguntas/json/banco-plan"
import { actualizarTotal } from "@/app/panel-de-control/preguntas/json/banco"
import { revalidatePath } from "next/cache"

export async function POST(req: Request) {
  try {
    if (!(await esAdmin())) return NextResponse.json({ error: "Sin permiso" }, { status: 403 })
    const { simulatorId, questionIds } = await req.json()
    if (!idValido(simulatorId)) throw new Conflicto("ID de simulador inválido")
    const ids = seleccion(questionIds)
    const asignadas = await mongoose.connection.transaction(async session => {
      const simulator = await Simulador.findById(simulatorId).session(session)
      if (!simulator) throw new Conflicto("Simulador no encontrado")
      const preguntas = await Pregunta.find({ _id: { $in: ids }, ...activo }, "_id simuladores").session(session)
      if (preguntas.length !== ids.length) throw new Conflicto("Alguna pregunta ya no está disponible. Recarga la lista.")
      const nuevas = preguntas.filter(p => !p.simuladores.map(String).includes(simulatorId)).map(p => p._id)
      if (nuevas.length) {
        await Pregunta.updateMany({ _id: { $in: nuevas }, ...activo }, { $addToSet: { simuladores: simulatorId } }, { session })
        await actualizarTotal(simulatorId, session)
      }
      return nuevas.length
    })
    revalidatePath("/panel-de-control/preguntas/json", "layout")
    return NextResponse.json({ ok: true, asignadas, mensaje: asignadas + " preguntas asignadas correctamente" })
  } catch (e) {
    return NextResponse.json({ error: e instanceof Conflicto ? e.message : "Error al asignar preguntas" }, { status: e instanceof Conflicto ? 409 : 500 })
  }
}
