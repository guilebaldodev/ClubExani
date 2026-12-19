import { test } from "node:test"
import assert from "node:assert/strict"
import { revision, seleccion, comprobarRevision, confirmarOperacion, operacionesRetiro } from "./banco-plan.ts"
import { validar } from "./validar.ts"

const a = "a".repeat(24), b = "b".repeat(24), c = "c".repeat(24)
test("rechaza selección vacía, objetos de consulta y IDs inválidos", () => {
  for (const invalida of [[], null, { $ne: null }, [{$ne:null}], [a, "invalido"]])
    assert.throws(() => seleccion(invalida))
})
test("elimina duplicados de la selección", () => assert.deepEqual(seleccion([a,a.toUpperCase(),b]),[a,b]))
test("la revisión es independiente del orden y detecta cambios aunque el total coincida", () => {
  comprobarRevision([a,b], revision([b,a]))
  assert.throws(() => comprobarRevision([a,c], revision([a,b])), /banco cambió/)
})
test("vaciar y reemplazar requieren destino explícitamente confirmado", () => {
  confirmarOperacion("vaciar", a, a)
  confirmarOperacion("reemplazar", a, a)
  assert.throws(() => confirmarOperacion("vaciar", b, a))
  assert.throws(() => confirmarOperacion("otro", a, a))
})
test("retirar de un simulador no archiva una pregunta compartida ni modifica su contenido", () => {
  const docs = [
    {_id:a, simuladores:[a], contenidoHTML:"Original", respuestas:[1,2,3]},
    {_id:b, simuladores:[a,b], contenidoHTML:"Compartida"},
    {_id:c, simuladores:[b], contenidoHTML:"Ajena"}
  ]
  // Aplicar los filtros y cambios generados por el servicio sobre documentos ficticios.
  for (const {filtro,cambio} of operacionesRetiro(a,[a,b])) {
    for (const doc of docs) {
      if (!filtro._id.$in.includes(doc._id) || doc.archivada) continue
      if (typeof filtro.simuladores === "string") {
        if (!doc.simuladores.includes(filtro.simuladores)) continue
      } else if (doc.simuladores.length !== filtro.simuladores.$size) continue
      if (cambio.$pull) doc.simuladores = doc.simuladores.filter(id => id !== cambio.$pull.simuladores)
      if (cambio.$set) Object.assign(doc,cambio.$set)
    }
  }
  assert.deepEqual(docs[0], {_id:a, simuladores:[], archivada:true, contenidoHTML:"Original", respuestas:[1,2,3]})
  assert.deepEqual(docs[1], {_id:b, simuladores:[b], contenidoHTML:"Compartida"})
  assert.deepEqual(docs[2], {_id:c, simuladores:[b], contenidoHTML:"Ajena"})
})
test("el reemplazo requiere JSON no vacío y válido", () => {
  for (const raw of ["[]", "[", "{}"]) assert.throws(() => validar(raw, ["Área"]))
})
