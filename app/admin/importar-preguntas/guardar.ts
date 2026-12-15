"use server"

import mongoose from "mongoose"
import { revalidatePath } from "next/cache"
import Pregunta from "@/models/Pregunta"
import Simulador from "@/models/Simulador"
import { areas, esAdmin } from "./datos"
import { clave, validar } from "./validar"

function html(s: string) {
  return "<p>" + s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/\r?\n/g,"<br>") + "</p>"
}

class Conflicto extends Error {}

export async function guardar(id: string, cantidad: number, raw: string) {
  if (!(await esAdmin()) || typeof id !== "string" || !/^[a-f0-9]{24}$/i.test(id))
    return { error: "Sin permiso o destino inválido." }
  try {
    const total = await mongoose.connection.transaction(async session => {
      const s = await Simulador.findById(id).session(session)
      if (!s) throw new Conflicto("El simulador ya no existe.")
      const lote = validar(raw, areas(s.examen))
      const actuales = await Pregunta.find({ simuladores: s._id }, "contenidoHTML").session(session)
      if (actuales.length !== cantidad) throw new Conflicto("El total cambió. Recarga y revisa el lote.")
      const existentes = new Set(actuales.map(p => clave(p.contenidoHTML)))
      const repetido = lote.findIndex(p => existentes.has(clave(p.pregunta)))
      if (repetido >= 0) throw new Conflicto("El reactivo " + (repetido+1) + " ya existe en este simulador.")
      await Pregunta.insertMany(lote.map(p => ({
        examen: s.examen, area: p.area, simuladores: [s._id], origen: p.origen,
        contenidoHTML: html(p.pregunta), resumen: p.pregunta.slice(0,120),
        respuestas: p.respuestas.map(r => ({
          html: html(r.texto), esCorrecta: r.esCorrecta, explicacion: html(r.explicacion)
        }))
      })), { session, ordered: true })
      const n = actuales.length + lote.length
      await Simulador.updateOne({ _id: s._id }, { $set: { totalPreguntas: n } }, { session })
      return n
    })
    revalidatePath("/admin/importar-preguntas")
    return { total }
  } catch (e) {
    return { error: e instanceof Conflicto ? e.message : "No se pudo confirmar la importación. Revisa el total antes de reintentar." }
  }
}
