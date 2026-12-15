import { test } from "node:test"
import assert from "node:assert/strict"
import { referencias } from "./referencias.ts"
import { validar } from "./validar.ts"

const area = "Pensamiento matemático"
const pregunta = {
  _id: "privado", simuladores: ["privado"], examen: "EXANI III", area, origen:"Examen",
  contenidoHTML: String.raw`<p>$\frac{1}{2}$</p><img src="/ejemplo.png">`,
  respuestas: Array.from({length:5}, (_,i) => ({
    _id:"privado", html:"<p>"+i+"</p>", explicacion:"$$x^2$$", esCorrecta:i===2
  }))
}
test("exporta 3, 4 y 5 opciones con contenido original, sin datos internos",()=>{
  const lote = [3,4,5].map(n=>({...pregunta,respuestas:pregunta.respuestas.slice(0,n)}))
  const r = referencias(lote,pregunta.examen,null,area)
  assert.equal(r.total,3)
  assert.deepEqual(r.opcionesPorPregunta,[3,4,5])
  assert.equal(JSON.stringify(r).includes("privado"),false)
  assert.equal(r.preguntas[0].contenidoHTML,pregunta.contenidoHTML)
  assert.equal(r.preguntas[1].respuestas[2].esCorrecta,true)
  assert.equal(r.preguntas[2].respuestas[4].explicacion,"$$x^2$$")
  assert.throws(()=>validar(JSON.stringify(r),[area]),/lista/)
})
test("la plantilla completada se puede importar por separado",()=>{
  const {plantilla} = referencias([pregunta],pregunta.examen,"Simulador 1",null)
  plantilla.pregunta = "Reactivo nuevo"
  plantilla.respuestas.forEach((r,i)=>{r.texto=String(i); r.explicacion="Razón"})
  assert.equal(validar(JSON.stringify([plantilla]),[area])[0].respuestas.length,5)
})
