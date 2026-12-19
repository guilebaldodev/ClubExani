import { test } from "node:test"
import assert from "node:assert/strict"
import { revision, seleccion, comprobarRevision, elegirRetiro, planificarRetiro, protegerSimulador } from "./banco-plan.ts"

const a = "a".repeat(24), b = "b".repeat(24), c = "c".repeat(24), d = "d".repeat(24)
const destino = "e".repeat(24), otro = "f".repeat(24)
const preguntas = [a,b,c].map(_id => ({ _id, simuladores: [destino] }))
const version = revision([a,b,c])

test("rechaza selección vacía, objetos de consulta y IDs inválidos", () => {
  for (const invalida of [[], null, { $ne: null }, [{$ne:null}], [a, "invalido"]])
    assert.throws(() => seleccion(invalida))
})
test("elimina duplicados de la selección", () => assert.deepEqual(seleccion([a,a.toUpperCase(),b]),[a,b]))
test("la revisión detecta cambios aunque el total coincida", () => {
  comprobarRevision([a,b], revision([b,a]))
  assert.throws(() => comprobarRevision([a,c], revision([a,b])), /banco cambió/)
})
test("individual, múltiple y total utilizan solo el banco seleccionado", () => {
  assert.deepEqual(elegirRetiro([a,b,c],"seleccion",[a],version,"ELIMINAR"),[a])
  assert.deepEqual(elegirRetiro([a,b,c],"seleccion",[a,c],version,"ELIMINAR"),[a,c])
  assert.deepEqual(elegirRetiro([a,b,c],"todas",[],version,"ELIMINAR"),[a,b,c])
})
test("rechaza preguntas ajenas, confirmación ausente, modo inválido y banco obsoleto", () => {
  assert.throws(() => elegirRetiro([a,b,c],"seleccion",[d],version,"ELIMINAR"))
  assert.throws(() => elegirRetiro([a,b,c],"todas",[],version,""))
  assert.throws(() => elegirRetiro([a,b,c],"otra",[],version,"ELIMINAR"))
  assert.throws(() => elegirRetiro([a,b,d],"todas",[],version,"ELIMINAR"))
  assert.throws(() => elegirRetiro([],"todas",[],revision([]),"ELIMINAR"))
})
test("banco de pago sin uso elimina físicamente todos sus documentos exclusivos", () => {
  assert.equal(protegerSimulador({tipo:"Completo"},false,false,false),false)
  assert.deepEqual(planificarRetiro(preguntas,destino,false,new Set()),{ eliminar:[a,b,c], archivar:[], desvincular:[], proteger:[] })
})
test("ventas, accesos, resultados o inicio previo protegen el banco", () => {
  const base = { tipo:"Completo" }
  for (const args of [[base,true,false,false],[base,false,true,false],[base,false,false,true],[{...base,bancoIniciado:true},false,false,false]])
    assert.equal(protegerSimulador(...args),true)
  assert.equal(protegerSimulador({tipo:"Diagnostico"},false,false,false),true)
  assert.deepEqual(planificarRetiro(preguntas,destino,true,new Set()).archivar,[a,b,c])
})
test("protege referencias por ID incluso provenientes de otro simulador", () => {
  const plan = planificarRetiro(preguntas,destino,false,new Set([b]))
  assert.deepEqual(plan.eliminar,[a,c]); assert.deepEqual(plan.archivar,[b])
})
test("las compartidas permanecen en otros simuladores y heredan la protección cuando corresponde", () => {
  const docs = [{_id:a,simuladores:[destino,otro]}, {_id:b,simuladores:[destino],conservarHistorial:true}]
  assert.deepEqual(planificarRetiro(docs,destino,false,new Set()),{eliminar:[],archivar:[b],desvincular:[a],proteger:[]})
  assert.deepEqual(planificarRetiro(docs,destino,true,new Set()).proteger,[a])
  assert.throws(() => planificarRetiro([{_id:c,simuladores:[otro]}],destino,false,new Set()))
})
test("la eliminación total no depende del límite de selección manual", () => {
  const ids = Array.from({length:1200},(_,i)=>i.toString(16).padStart(24,"0"))
  assert.equal(elegirRetiro(ids,"todas",[],revision(ids),"ELIMINAR").length,1200)
})
