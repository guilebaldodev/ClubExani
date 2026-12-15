"use client"

import { useState } from "react"
import { guardar } from "./guardar"
import { validar, limite, type Destino } from "./validar"

const boton = "rounded-lg border px-4 py-2 disabled:opacity-40"
export default function Importador({ destinos }: { destinos: Destino[] }) {
  const [id, elegir] = useState("")
  const [raw, archivo] = useState("")
  const [lista, cargar] = useState<ReturnType<typeof validar>>([])
  const [i, ir] = useState(0)
  const [mensaje, avisar] = useState("")
  const [ocupado, esperar] = useState(false)
  const s = destinos.find(d => d.id === id)
  const p = lista[i]

  function limpiar() {
    archivo(""); cargar([]); ir(0); avisar("")
  }

  async function leer(file: File) {
    if (!s) return
    limpiar()
    esperar(true)
    try {
      if (file.size > limite) throw Error("El archivo supera los 500 KB.")
      const contenido = await file.text()
      cargar(validar(contenido, s.areas))
      archivo(contenido)
    } catch (e) { avisar((e as Error).message) }
    finally { esperar(false) }
  }

  async function enviar() {
    if (!s || ocupado || !confirm("¿Agregar " + lista.length + " reactivos a " + s.titulo + "?")) return
    esperar(true)
    try {
      const r = await guardar(id, s.cantidad, raw)
      if (r.error) return avisar(r.error)
      limpiar(); elegir("")
      avisar(s.titulo + ": se agregaron " + lista.length + " reactivos. Total: " + r.total)
    } catch { avisar("No hubo confirmación. Recarga y comprueba el total.") }
    finally { esperar(false) }
  }

  return <main className="mx-auto max-w-3xl space-y-5 px-5 py-12 text-slate-900">
    <h1 className="text-3xl font-bold">Importar preguntas</h1>
    <label className="block">Simulador de destino
      <select className="mt-2 w-full rounded-lg border p-3" disabled={ocupado} value={id}
        onChange={e => { limpiar(); elegir(e.target.value) }}>
        <option value="">Selecciona un simulador</option>
        {destinos.map(d => <option key={d.id} value={d.id}>{d.examen} · {d.titulo} ({d.cantidad})</option>)}
      </select>
    </label>
    {s && <>
      <p>Áreas válidas: {s.areas.join(", ")}</p>
      <a className="text-blue-700 underline" download="preguntas.json" href={"data:application/json;charset=utf-8," + encodeURIComponent(JSON.stringify([{
        pregunta: "", area: s.areas[0], origen: "IA",
        respuestas: [true,false,false].map(esCorrecta => ({ texto: "", esCorrecta, explicacion: "" }))
      }], null, 2))}>Descargar plantilla JSON</a>
      <p>Usa texto sin HTML. Repite el objeto para cada pregunta. Usa IA o Examen como origen y marca una sola respuesta correcta por pregunta.</p>
      <label className="block">Archivo JSON (hasta 500 KB)
        <input className="block py-2" type="file" key={id} disabled={ocupado} accept=".json"
          onChange={e => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void leer(f) }} />
      </label>
    </>}
    <p role="status">{ocupado ? "Procesando…" : mensaje}</p>
    {s && p && <section className="space-y-4 rounded-xl border p-5">
      <p className="font-semibold">{s.cantidad} actuales + {lista.length} nuevos = {s.cantidad + lista.length} reactivos</p>
      <p>{i+1} de {lista.length} · {p.area} · {p.origen}</p>
      <h2 className="whitespace-pre-wrap break-words text-lg">{p.pregunta}</h2>
      {p.respuestas.map((r,j) => <div key={j} className={"whitespace-pre-wrap break-words rounded-lg p-3 " + (r.esCorrecta ? "bg-green-100" : "bg-slate-100")}>
        <strong>{j+1}. {r.texto} {r.esCorrecta && "✓ Correcta"}</strong>
        <p>{r.explicacion}</p>
      </div>)}
      <div className="flex flex-wrap gap-3">
        <button className={boton} disabled={!i || ocupado} onClick={() => ir(i-1)}>Anterior</button>
        <button className={boton} disabled={i+1 === lista.length || ocupado} onClick={() => ir(i+1)}>Siguiente</button>
        <button className={boton+" bg-blue-700 text-white"} disabled={ocupado} onClick={enviar}>Importar {lista.length} reactivos</button>
      </div>
    </section>}
  </main>
}
