import { esAdmin } from "../datos"
import { referencias, type Fuente } from "../referencias"
import Simulador from "@/models/Simulador"
import Pregunta from "@/models/Pregunta"
import { EXAMENES } from "@/consts/options"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" }
  const error = (mensaje: string, status: number) => new Response(mensaje, {status,headers})
  try {
    if (!(await esAdmin())) return error("Se requiere una cuenta administradora.",403)
    const params = new URL(req.url).searchParams
    const id = params.get("simulador")
    const examen = params.get("examen")
    const area = params.get("area") || null
    if (!examen || !EXAMENES.some(e => e === examen) ||
        (id !== null && !/^[a-f0-9]{24}$/i.test(id))) return error("Selección inválida.",400)
    const simulador = id ? await Simulador.findOne({_id:id, examen},"titulo") : null
    if (id && !simulador) return error("El simulador no pertenece al examen.",404)
    const filtro = {
      archivada: { $ne: true },
      ...(id ? { simuladores: id } : { examen }),
      ...(area ? {area} : {})
    }
    const datos = await Pregunta.find(filtro, {
      _id:0, examen:1, area:1, origen:1, contenidoHTML:1,
      "respuestas.html":1, "respuestas.esCorrecta":1, "respuestas.explicacion":1
    }).sort({area:1,_id:1}).lean<Fuente[]>()
    if (!datos.length) return error("No hay preguntas para esa selección.",404)
    const salida = referencias(datos, examen, simulador?.titulo ?? null, area)
    const slug = [examen, simulador?.titulo, area].filter(Boolean).join("-").normalize("NFD")
      .replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/gi,"-").toLowerCase().slice(0,120)
    return new Response(JSON.stringify(salida,null,2), {headers:{
      ...headers, "Content-Type":"application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="referencias-' + slug + '.json"'
    }})
  } catch {
    return error("No se pudo exportar el banco de preguntas.",500)
  }
}

