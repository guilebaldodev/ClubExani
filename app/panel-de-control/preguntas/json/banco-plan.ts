import { createHash } from "node:crypto"

export const activo = { archivada: { $ne: true } }
export const idValido = (id: unknown): id is string => typeof id === "string" && /^[a-f0-9]{24}$/i.test(id)

export class Conflicto extends Error {}

export function revision(ids: unknown[]) {
  return createHash("sha256").update(ids.map(String).sort().join(",")).digest("hex")
}

export function seleccion(ids: unknown) {
  if (!Array.isArray(ids) || !ids.length || ids.length > 1000 || !ids.every(idValido))
    throw new Conflicto("Selecciona entre 1 y 1000 preguntas válidas.")
  return Array.from(new Set(ids.map(id => id.toLowerCase())))
}

export function comprobarRevision(ids: unknown[], esperada: unknown) {
  if (revision(ids) !== esperada)
    throw new Conflicto("El banco cambió. Recarga la página y vuelve a revisar las preguntas.")
}

export function confirmarOperacion(operacion: unknown, confirmacion: unknown, id: string) {
  if ((operacion !== "vaciar" && operacion !== "reemplazar") || confirmacion !== id)
    throw new Conflicto("La operación requiere confirmar el simulador de destino.")
}

// Las dos escrituras se ejecutan dentro de la misma transacción.
// Solo se archivan documentos que quedaron sin ningún simulador.
export function operacionesRetiro(id: string, ids: unknown[]) {
  return [
    { filtro: { _id: { $in: ids }, simuladores: id, ...activo }, cambio: { $pull: { simuladores: id } } },
    { filtro: { _id: { $in: ids }, simuladores: { $size: 0 }, ...activo }, cambio: { $set: { archivada: true } } }
  ]
}
