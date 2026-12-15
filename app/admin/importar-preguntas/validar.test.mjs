// Ejecutar con node --experimental-strip-types --test validar.test.mjs
import { test } from "node:test"
import assert from "node:assert/strict"
import { validar, clave } from "./validar.ts"

const area = "Pensamiento matemático"
const datos = {
  pregunta: "¿Cuánto es 2 + 3?", area, origen: "IA",
  respuestas: [
    { texto: "5", esCorrecta: true, explicacion: "La suma es 5." },
    { texto: "6", esCorrecta: false, explicacion: "6 es el producto." }
  ]
}
const leer = lote => validar(JSON.stringify(lote), [area])
test("73 preguntas", () => assert.equal(leer(Array.from({length:73},(_,i)=>({...datos,pregunta:"Pregunta "+i}))).length,73))
test("HTML previo", () => assert.equal(clave("<p>  Ejemplo </p>"),clave("ejemplo")))
test("JSON incompleto", () => assert.throws(()=>validar("[",[area])))
test("vacío", () => assert.throws(()=>leer([])))
test("tamaño", () => assert.throws(()=>validar("á".repeat(250001),[area]),/500/))
test("duplicado", () => assert.throws(()=>leer([datos,{...datos,pregunta:datos.pregunta.toUpperCase()}]),/Reactivo 2/))
for (const [nombre, cambio] of Object.entries({
  origen: {origen:"otro"}, area: {area:"Biología"}, html: {pregunta:"<b>Hola</b>"},
  opciones: {respuestas:[]}, repetidas: {respuestas:datos.respuestas.map(r=>({...r,texto:"5"}))},
  ninguna: {respuestas:datos.respuestas.map(r=>({...r,esCorrecta:false}))},
  varias: {respuestas:datos.respuestas.map(r=>({...r,esCorrecta:true}))},
  explicaciones: {respuestas:datos.respuestas.map(r=>({...r,explicacion:""}))}
})) test(nombre,()=>assert.throws(()=>leer([{...datos,...cambio}]),/Reactivo 1/))
