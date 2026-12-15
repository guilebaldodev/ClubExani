export type Destino = { id: string; titulo: string; examen: string; areas: string[]; cantidad: number }
export const limite = 500000

function texto(valor: unknown, campo: string) {
  if (typeof valor !== "string" || !valor.trim() || /<\/?[a-z!]/i.test(valor))
    throw Error(campo + ": se requiere texto sin etiquetas HTML.")
  return valor.trim()
}

export function clave(s: string) {
  return s.replace(/<[^>]*>/g, " ").replace(/&lt;/g,"<").replace(/&gt;/g,">")
    .replace(/&amp;/g,"&").normalize("NFC").trim().replace(/\s+/g," ").toLowerCase()
}

export function validar(raw: string, areas: string[]) {
  if (typeof raw !== "string" || new TextEncoder().encode(raw).length > limite)
    throw Error("El JSON debe pesar como máximo 500 KB.")
  let lista: unknown
  try { lista = JSON.parse(raw) } catch { throw Error("JSON inválido. Comprueba comillas, comas y corchetes.") }
  if (!Array.isArray(lista) || !lista.length) throw Error("Se espera una lista de preguntas.")
  const vistos = new Set<string>()
  return lista.map((dato: unknown, i) => {
    try {
      if (!dato || typeof dato !== "object") throw Error("Formato inválido.")
      const p = dato as Record<string, unknown>
      const pregunta = texto(p.pregunta, "Pregunta")
      const area = texto(p.area, "Área")
      if (!areas.includes(area)) throw Error("Área ajena al examen: " + area)
      if (p.origen !== "IA" && p.origen !== "Examen") throw Error("Origen esperado: IA o Examen.")
      if (!Array.isArray(p.respuestas) || p.respuestas.length < 2) throw Error("Faltan opciones.")
      const respuestas = p.respuestas.map((r: unknown, j) => {
        const op = r as Record<string, unknown>
        if (typeof op?.esCorrecta !== "boolean") throw Error("Opción " + (j+1) + ": indica esCorrecta con true o false.")
        return { texto: texto(op.texto, "Opción " + (j+1)), esCorrecta: op.esCorrecta,
          explicacion: texto(op.explicacion, "Explicación " + (j+1)) }
      })
      if (respuestas.filter(r => r.esCorrecta).length !== 1) throw Error("Debe haber una sola opción correcta.")
      if (new Set(respuestas.map(r => clave(r.texto))).size !== respuestas.length) throw Error("Opciones repetidas.")
      if (vistos.has(clave(pregunta))) throw Error("Enunciado repetido en el archivo.")
      vistos.add(clave(pregunta))
      return { pregunta, area, origen: p.origen, respuestas }
    } catch (e) { throw Error("Reactivo " + (i+1) + ": " + (e as Error).message) }
  })
}
