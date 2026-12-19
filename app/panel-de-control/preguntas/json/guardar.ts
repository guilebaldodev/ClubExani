"use server"

import mongoose from "mongoose"
import { revalidatePath } from "next/cache"
import Pregunta from "@/models/Pregunta"
import Simulador from "@/models/Simulador"
import { areas, esAdmin } from "./datos"
import { clave, validar, formato } from "./validar"
import { activo, Conflicto, idValido, comprobarRevision, confirmarOperacion } from "./banco-plan"
import { retirarDelSimulador, actualizarTotal } from "./banco"

export async function guardar(
  id: string, cantidad: number, raw: string,
  operacion: "agregar" | "reemplazar" | "vaciar" = "agregar",
  revision?: string, confirmacion?: string
) {
  if (!(await esAdmin()) || !idValido(id)) return { error: "Sin permiso o destino inválido." }
  try {
    if (operacion !== "agregar") confirmarOperacion(operacion, confirmacion, id)
    const total = await mongoose.connection.transaction(async session => {
      const s = await Simulador.findById(id).session(session)
      if (!s) throw new Conflicto("El simulador ya no existe.")
      let lote: ReturnType<typeof validar>
      try { lote = operacion === "vaciar" ? [] : validar(raw, areas(s.examen)) }
      catch (e) { throw new Conflicto((e as Error).message) }
      const actuales = await Pregunta.find({ simuladores: s._id, ...activo }, "contenidoHTML").session(session)
      if (actuales.length !== cantidad) throw new Conflicto("El total cambió. Recarga y revisa el lote.")
      if (operacion !== "agregar") {
        comprobarRevision(actuales.map(p => p._id), revision)
        await retirarDelSimulador(id, actuales.map(p => p._id), session)
      } else {
        const existentes = new Set(actuales.map(p => clave(p.contenidoHTML)))
        const repetido = lote.findIndex(p => existentes.has(clave(formato(p).contenidoHTML)))
        if (repetido >= 0) throw new Conflicto("El reactivo " + (repetido+1) + " ya existe en este simulador.")
      }
      if (lote.length) await Pregunta.insertMany(lote.map(p => ({
        examen: s.examen, area: p.area, simuladores: [s._id], origen: p.origen,
        resumen: p.pregunta.slice(0,120), ...formato(p)
      })), { session, ordered: true })
      return actualizarTotal(id, session)
    })
    revalidatePath("/panel-de-control/preguntas/json", "layout")
    revalidatePath("/panel-de-control/preguntas")
    revalidatePath("/panel-de-control/simuladores")
    revalidatePath("/simuladores", "layout")
    return { total }
  } catch (e) {
    return { error: e instanceof Conflicto ? e.message : "No se pudo confirmar la operación. Recarga y comprueba el banco antes de reintentar." }
  }
}
