import mongoose, { type ClientSession } from "mongoose"
import Pregunta from "@/models/Pregunta"
import Simulador from "@/models/Simulador"
import { activo, Conflicto, seleccion, idValido, operacionesRetiro } from "./banco-plan"

// Conservar documentos originales: los progresos contienen sus IDs y las
// sesiones ya iniciadas han recibido sus preguntas y respuestas originales.
export async function retirarDelSimulador(id: string, ids: unknown[], session: ClientSession) {
  if (!ids.length) return
  for (const { filtro, cambio } of operacionesRetiro(id, ids))
    await Pregunta.updateMany(filtro, cambio, { session })
}

export async function actualizarTotal(id: string, session: ClientSession) {
  const total = await Pregunta.countDocuments({ simuladores: id, ...activo }).session(session)
  await Simulador.updateOne({ _id: id }, { $set: { totalPreguntas: total, contador: total } }, { session })
  return total
}

// Sin destino: retirar las seleccionadas de todos sus simuladores.
// Con destino: solo retirar de ese simulador (las asociaciones compartidas permanecen).
export async function retirarSeleccion(rawIds: unknown, destino?: unknown) {
  const ids = seleccion(rawIds)
  if (destino !== undefined && !idValido(destino)) throw new Conflicto("Destino inválido.")
  return mongoose.connection.transaction(async session => {
    const filtro = { _id: { $in: ids }, ...activo, ...(destino ? { simuladores: destino } : {}) }
    const actuales = await Pregunta.find(filtro, "_id simuladores").session(session)
    if (actuales.length !== ids.length) throw new Conflicto("La selección cambió. Recarga la lista.")
    const simuladores = destino ? [String(destino)] : Array.from(new Set<string>(
      actuales.flatMap(p => p.simuladores.map(String))
    ))
    if (typeof destino === "string") {
      await retirarDelSimulador(destino, ids, session)
    } else {
      await Pregunta.updateMany(filtro, { $set: { archivada: true, simuladores: [] } }, { session })
    }
    for (const id of simuladores.sort()) await actualizarTotal(id, session)
    return actuales.length
  })
}
