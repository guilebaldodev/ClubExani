import { createHash } from "node:crypto"

export const activo = { archivada: { $ne: true } }
export const idValido = (id: unknown): id is string => typeof id === "string" && /^[a-f0-9]{24}$/i.test(id)
export class Conflicto extends Error {}

export function revision(ids: unknown[]) {
  return createHash("sha256").update(ids.map(String).sort().join(",")).digest("hex")
}

export function seleccion(ids: unknown): string[] {
  if (!Array.isArray(ids) || !ids.length || ids.length > 1000 || !ids.every(idValido))
    throw new Conflicto("Selecciona entre 1 y 1000 preguntas válidas.")
  return Array.from(new Set<string>(ids.map(id => id.toLowerCase())))
}

export function comprobarRevision(ids: unknown[], esperada: unknown) {
  if (revision(ids) !== esperada)
    throw new Conflicto("El banco cambió. Recarga la página y vuelve a revisar las preguntas.")
}

export function elegirRetiro(idsBanco: string[], modo: unknown, ids: unknown, version: unknown, confirmacion: unknown) {
  if (confirmacion !== "ELIMINAR") throw new Conflicto("Confirma la eliminación.")
  comprobarRevision(idsBanco, version)
  if (modo === "todas") {
    if (!idsBanco.length) throw new Conflicto("El simulador está vacío.")
    return idsBanco
  }
  if (modo !== "seleccion") throw new Conflicto("Operación inválida.")
  const elegidas = seleccion(ids)
  const disponibles = new Set(idsBanco)
  if (!elegidas.every(id => disponibles.has(id))) throw new Conflicto("La selección cambió. Recarga la lista.")
  return elegidas
}

export type PreguntaRetiro = { _id: unknown; simuladores: unknown[]; conservarHistorial?: boolean }

// Las preguntas compartidas nunca se destruyen al retirar de un solo destino.
// Los documentos con historial conocido o potencial se conservan.
export function planificarRetiro(preguntas: PreguntaRetiro[], destino: string, protegerBanco: boolean, referencias: Set<string>) {
  const plan = { eliminar: [] as string[], archivar: [] as string[], desvincular: [] as string[], proteger: [] as string[] }
  for (const p of preguntas) {
    const id = String(p._id)
    const simuladores = p.simuladores.map(String)
    if (!simuladores.includes(destino)) throw new Conflicto("La pregunta no pertenece al simulador.")
    const conservar = protegerBanco || p.conservarHistorial === true || referencias.has(id)
    if (simuladores.some(s => s !== destino)) {
      plan.desvincular.push(id)
      if (conservar) plan.proteger.push(id)
    } else if (conservar) plan.archivar.push(id)
    else plan.eliminar.push(id)
  }
  return plan
}

// Los diagnósticos existentes pueden haber sido iniciados por invitados, sin
// registro de sesión. En ese caso no podemos demostrar ausencia de uso.
export function protegerSimulador(estado: { tipo?: string; bancoIniciado?: boolean }, acceso: boolean, venta: boolean, progreso: boolean) {
  return (estado.tipo !== "Completo" && estado.tipo !== "Parcial") || estado.bancoIniciado === true || acceso || venta || progreso
}
