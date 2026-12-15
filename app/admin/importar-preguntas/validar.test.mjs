// Ejecutar con node --experimental-strip-types --test validar.test.mjs
import { test } from "node:test"
import assert from "node:assert/strict"
import { validar, clave, formato } from "./validar.ts"

const area = "Pensamiento matemático"
const datos = {
  pregunta: "¿Cuánto es 2 + 3?", area, origen: "IA",
  respuestas: [
    { texto: "5", esCorrecta: true, explicacion: "La suma es 5." },
    { texto: "4", esCorrecta: false, explicacion: "Falta una unidad." },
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

for (const n of [2,3,4,5,6]) test(n+" opciones", () => {
  const respuestas = Array.from({length:n}, (_,i)=>({texto:String(i),esCorrecta:i===0,explicacion:"Razón"}))
  const ejecutar = () => leer([{...datos,respuestas}])
  if (n<3 || n>5) assert.throws(ejecutar,/3, 4 o 5/)
  else assert.equal(formato(ejecutar()[0]).respuestas.length,n)
})

test("conserva imágenes, fórmulas y opciones gráficas al reenviar", () => {
  const lote = leer([{...datos,pregunta:String.raw`Evalúa $\frac{1}{2}$`, imagen:"/grafica.png",
    respuestas:datos.respuestas.map((r,i)=>({...r,texto:"",imagen:"https://example.org/"+i+".png",
      explicacion:"$$2^2$$",imagenExplicacion:"/solucion.png"}))}])
  const html = formato(leer(lote)[0])
  assert.match(html.contenidoHTML,/\\frac/)
  assert.match(html.contenidoHTML,/grafica.png/)
  assert.match(html.respuestas[2].html,/2.png/)
  assert.match(html.respuestas[0].explicacion,/solucion.png/)
  assert.ok(html.respuestas[0].explicacion.includes("$$2^2$$"))
})
test("bloquea atributos inyectados y esquemas no permitidos",()=>{
  for (const imagen of ['//otro.com/a','javascript:alert(1)','/x"onload="a','data:text/html,aaa'])
    assert.throws(()=>leer([{...datos,imagen}]))
})
test("distingue dos gráficas con la misma consigna",()=>{
  const a = {...datos,imagen:"/a.png"}
  assert.equal(leer([a,{...a,imagen:"/b.png"}]).length,2)
  assert.throws(()=>leer([a,a]))
})
