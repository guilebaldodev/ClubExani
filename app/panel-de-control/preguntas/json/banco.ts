import mongoose, { type ClientSession } from "mongoose"
import Pregunta from "@/models/Pregunta"
import Simulador from "@/models/Simulador"
import Usuario from "@/models/Usuario"
import Progreso from "@/models/Progreso"
import Venta from "@/models/Venta"
import Paquete from "@/models/Paquete"
import Guia from "@/models/Guia"
import { activo, Conflicto, seleccion, idValido, planificarRetiro, protegerSimulador } from "./banco-plan"

export async function retirarDelSimulador(id: string, ids: string[], session: ClientSession) {
  const simulador = await Simulador.findById(id).select("tipo bancoIniciado").session(session)
  if (!simulador) throw new Conflicto("El simulador ya no existe.")
  const filtro = { _id: { $in: ids }, simuladores: id, ...activo }
  const preguntas = await Pregunta.find(filtro, "_id simuladores conservarHistorial").session(session)
  if (preguntas.length !== ids.length) throw new Conflicto("La selección cambió. Recarga la lista.")

  const acceso = Boolean(await Usuario.exists({ "simuladoresCanjeados.simuladorId": id }).session(session))
  const progreso = Boolean(await Progreso.exists({ simulatorId: id }).session(session))
  const paquetes = (await Paquete.find({ simuladores: id }, "_id").session(session)).map(p => p._id)
  const guias = (await Guia.find({ simuladores: id }, "_id").session(session)).map(g => g._id)
  const venta = Boolean(await Venta.exists({ $or: [
    { tipoProducto: "simulador", productoId: id },
    { tipoProducto: "paquete", productoId: { $in: paquetes } },
    { tipoProducto: "guia", productoId: { $in: guias } },
  ] }).session(session))
  const protegido = protegerSimulador(simulador, acceso, venta, progreso)

  // Consultar por ID, también si el progreso pertenece a otro simulador.
  const objetivos = ids.map(id => new mongoose.Types.ObjectId(id))
  const referencias = protegido ? [] : await Progreso.aggregate<{ _id: mongoose.Types.ObjectId }>([
    { $match: { "solvedQuestions.questionId": { $in: objetivos } } },
    { $unwind: "$solvedQuestions" },
    { $match: { "solvedQuestions.questionId": { $in: objetivos } } },
    { $group: { _id: "$solvedQuestions.questionId" } }
  ]).session(session)
  const plan = planificarRetiro(preguntas, id, protegido, new Set<string>(referencias.map(p => String(p._id))))

  if (plan.proteger.length) await Pregunta.updateMany(
    { _id: { $in: plan.proteger }, simuladores: id, ...activo },
    { $set: { conservarHistorial: true } }, { session }
  )
  if (plan.desvincular.length) await Pregunta.updateMany(
    { _id: { $in: plan.desvincular }, simuladores: id, ...activo },
    { $pull: { simuladores: id } }, { session }
  )
  if (plan.archivar.length) await Pregunta.updateMany(
    { _id: { $in: plan.archivar }, simuladores: id, ...activo },
    { $set: { archivada: true, conservarHistorial: true, simuladores: [] } }, { session }
  )
  if (plan.eliminar.length) {
    const borradas = await Pregunta.deleteMany({
      _id: { $in: plan.eliminar }, simuladores: { $all: [id], $size: 1 },
      conservarHistorial: { $ne: true }, ...activo
    }, { session })
    if (borradas.deletedCount !== plan.eliminar.length) throw new Conflicto("El banco cambió durante la eliminación.")
  }
  return { eliminadas: plan.eliminar.length, archivadas: plan.archivar.length, desvinculadas: plan.desvincular.length }
}

export async function actualizarTotal(id: string, session: ClientSession) {
  const total = await Pregunta.countDocuments({ simuladores: id, ...activo }).session(session)
  await Simulador.updateOne({ _id: id }, { $set: { totalPreguntas: total, contador: total } }, { session })
  return total
}

// La ruta general sin destino conserva los documentos de forma prudente;
// la eliminación definitiva se limita a la operación por simulador.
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
      await Pregunta.updateMany(filtro, { $set: { archivada: true, conservarHistorial: true, simuladores: [] } }, { session })
    }
    for (const id of simuladores.sort()) await actualizarTotal(id, session)
    return actuales.length
  }, { readConcern: { level: "snapshot" } })
}
