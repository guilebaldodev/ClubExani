export type Fuente = {
  contenidoHTML: string
  area: string
  examen: string
  origen: string
  respuestas: {html: string; explicacion: string; esCorrecta: boolean}[]
}

export function referencias(datos: Fuente[], examen: string, simulador: string | null, area: string | null) {
  const preguntas = datos.map((p, i) => ({
    numero: i+1, examen: p.examen, area: p.area, origen: p.origen,
    contenidoHTML: p.contenidoHTML,
    respuestas: p.respuestas.map(r => ({
      html: r.html, esCorrecta: r.esCorrecta, explicacion: r.explicacion
    }))
  }))
  return {
    tipo: "Referencias de Simulandum",
    examen, simulador, area, total: preguntas.length,
    opcionesPorPregunta: Array.from(new Set(preguntas.map(p => p.respuestas.length))).sort(),
    instrucciones: "Usa las preguntas solo como ejemplos de estilo y dificultad. Crea enunciados originales, verifica la solución y justifica cada opción. Devuelve solo un arreglo JSON de preguntas nuevas según la plantilla, con 3, 4 o 5 opciones según corresponda, una correcta, texto sin HTML, fórmulas entre $ y solo URLs de imágenes disponibles. No copies las preguntas de referencia.",
    plantilla: {
      pregunta: "", imagen: "", area: area ?? preguntas[0]?.area ?? "", origen: "IA",
      respuestas: Array.from({length: preguntas[0]?.respuestas.length || 3}, (_, i) => ({
        texto: "", imagen: "", esCorrecta: i === 0, explicacion: "", imagenExplicacion: ""
      }))
    },
    preguntas
  }
}
