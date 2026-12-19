export type Destino = { id: string; titulo: string; examen: string; areas: string[]; cantidad: number; revision: string }
export const limite = 500000

function texto(valor: unknown, campo: string) {
  if (typeof valor !== "string" || !valor.trim() || /<\/?[a-z!][^<>]*>/i.test(valor))
    throw Error(campo + ": se requiere texto sin etiquetas HTML.")
  return valor.trim()
}

function imagen(valor: unknown) {
  if (valor === undefined || valor === "") return undefined
  if (typeof valor !== "string" || /[\s<>"'\\]/.test(valor) ||
      !/^(https:\/\/|\/(?!\/))/i.test(valor)) throw Error("Usa una URL HTTPS o ruta local de imagen.")
  const url = new URL(valor, "https://www.simulandum.com")
  if (url.username || url.password || url.protocol !== "https:") throw Error("Imagen no válida.")
  return valor
}

function escapar(s: string) {
  return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")
}

function bloque(s: string, clase: string, src?: string) {
  const parrafo = s ? "<p>" + escapar(s).replace(/\r?\n/g,"<br>") + "</p>" : ""
  const img = src ? '<div><img src="' + escapar(src) + '" alt="Ilustración" /></div>' : ""
  return '<div class="' + clase + '">' + parrafo + img + "</div>"
}

export type Item = ReturnType<typeof validar>[number]

export function formato(p: Item) {
  return {
    contenidoHTML: bloque(p.pregunta, p.imagen ? "config-text-with-image" : "config-text-simple", p.imagen),
    respuestas: p.respuestas.map(r => ({
      html: bloque(r.texto, r.imagen ? "config-image-answer" : "config-text-simple-answer", r.imagen),
      esCorrecta: r.esCorrecta,
      explicacion: bloque(r.explicacion, "text-simple-explanation", r.imagenExplicacion)
    }))
  }
}

export function clave(s: string) {
  return s.replace(/<img\b[^>]*?\bsrc=["']([^"']+)["'][^>]*>/gi, " $1 ").replace(/<[^>]*>/g, " ").replace(/&quot;/g, '"').replace(/&lt;/g,"<").replace(/&gt;/g,">")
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
      if (!Array.isArray(p.respuestas) || p.respuestas.length < 3 || p.respuestas.length > 5) throw Error("Usa 3, 4 o 5 opciones.")
      const respuestas = p.respuestas.map((r: unknown, j) => {
        const op = r as Record<string, unknown>
        if (typeof op?.esCorrecta !== "boolean") throw Error("Opción " + (j+1) + ": indica esCorrecta con true o false.")
        const src = imagen(op.imagen)
        const contenido = src && (op.texto === undefined || op.texto === "") ? "" : texto(op.texto, "Opción " + (j+1))
        return { texto: contenido, imagen: src, imagenExplicacion: imagen(op.imagenExplicacion), esCorrecta: op.esCorrecta,
          explicacion: texto(op.explicacion, "Explicación " + (j+1)) }
      })
      if (respuestas.filter(r => r.esCorrecta).length !== 1) throw Error("Debe haber una sola opción correcta.")
      if (new Set(respuestas.map(r => clave(r.texto) + "|" + (r.imagen ?? ""))).size !== respuestas.length) throw Error("Opciones repetidas.")
      const item = { pregunta, imagen: imagen(p.imagen), area, origen: p.origen, respuestas }
      const llave = clave(bloque(pregunta, "", item.imagen))
      if (vistos.has(llave)) throw Error("Enunciado repetido en el archivo.")
      vistos.add(llave)
      return item
    } catch (e) { throw Error("Reactivo " + (i+1) + ": " + (e as Error).message) }
  })
}

