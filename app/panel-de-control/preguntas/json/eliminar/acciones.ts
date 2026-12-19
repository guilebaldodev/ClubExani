"use server"

import mongoose from "mongoose"
import { revalidatePath } from "next/cache"
import Pregunta from "@/models/Pregunta"
import Simulador from "@/models/Simulador"
import { esAdmin } from "../datos"
import { activo, Conflicto, idValido, revision, elegirRetiro } from "../banco-plan"
import { actualizarTotal, retirarDelSimulador } from "../banco"

export async function listarBanco(id: string) {
  try {
    if (!(await esAdmin()) || !idValido(id)) return { error: "Sin permiso o destino inválido." }
    if (!(await Simulador.exists({ _id: id }))) return { error: "El simulador no existe." }
    const datos = await Pregunta.find({ simuladores: id, ...activo }, "_id resumen area contenidoHTML")
      .sort({ _id: 1 }).lean()
    const preguntas = datos.map(p => ({
      id: String(p._id), resumen: String(p.resumen || ""), area: String(p.area || ""),
      contenidoHTML: String(p.contenidoHTML || "")
    }))
    return { preguntas, version: revision(preguntas.map(p => p.id)) }
  } catch {
    return { error: "No se pudo consultar el banco de preguntas." }
  }
}

export async function eliminarBanco(id: string, modo: "seleccion" | "todas", ids: string[], version: string, confirmacion: string) {
  try {
    if (!(await esAdmin()) || !idValido(id)) return { error: "Sin permiso o destino inválido." }
    const resultado = await mongoose.connection.transaction(async session => {
      const actuales = await Pregunta.find({ simuladores: id, ...activo }, "_id").session(session)
      const elegidas = elegirRetiro(actuales.map(p => String(p._id)), modo, ids, version, confirmacion)
      const retiradas = await retirarDelSimulador(id, elegidas, session)
      const total = await actualizarTotal(id, session)
      return { ...retiradas, total }
    }, { readConcern: { level: "snapshot" } })
    revalidatePath("/panel-de-control/preguntas/json", "layout")
    revalidatePath("/panel-de-control/preguntas")
    revalidatePath("/panel-de-control/simuladores")
    revalidatePath("/simuladores", "layout")
    return resultado
  } catch (e) {
    return { error: e instanceof Conflicto ? e.message : "No se pudo confirmar la eliminación. Recarga y comprueba el banco." }
  }
}
