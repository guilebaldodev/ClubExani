"use client"

import { useState } from "react"
import { EXAMENES, AREAS_POR_EXAMEN } from "@/consts/options"
import type { Destino } from "./validar"
import ui from "./importador.module.css"

export default function Exportar({ destinos }: { destinos: Destino[] }) {
  const [examen, elegir] = useState<string>("")
  const [id, seleccionar] = useState("")
  const [area, filtrar] = useState("")
  const [mensaje, avisar] = useState("")
  const [ocupado, esperar] = useState(false)
  const areas = AREAS_POR_EXAMEN[examen as keyof typeof AREAS_POR_EXAMEN] ?? []

  async function descargar() {
    if (!examen || ocupado) return
    esperar(true)
    avisar("")
    try {
      const query = new URLSearchParams({ examen })
      if (id) query.set("simulador", id)
      if (area) query.set("area", area)
      const res = await fetch("/admin/importar-preguntas/exportar?" + query, {cache:"no-store"})
      if (!res.ok) {
        avisar(res.headers.get("Content-Type")?.startsWith("text/plain") ? await res.text() : "Error de descarga.")
        return
      }
      const blob = await res.blob()
      const datos = JSON.parse(await blob.text())
      const enlace = document.createElement("a")
      enlace.href = URL.createObjectURL(blob)
      enlace.download = res.headers.get("Content-Disposition")?.match(/filename="([^"]+)"/)?.[1] ?? "referencias.json"
      document.body.appendChild(enlace)
      enlace.click()
      enlace.remove()
      setTimeout(() => URL.revokeObjectURL(enlace.href), 30000)
      avisar("Descarga iniciada: " + datos.total + " preguntas.")
    } catch {
      avisar("No se pudo descargar el JSON. Revisa tu sesión y vuelve a intentar.")
    } finally { esperar(false) }
  }

  return <section>
    <h2>Exportar ejemplos</h2>
    <p>Descarga preguntas con respuestas y explicaciones. El banco completo incluye las preguntas sin asignar. La descarga no modifica el examen.</p>
    <div className={ui.barra}>
      <label>Examen
        <select value={examen} disabled={ocupado} onChange={e => {
          elegir(e.target.value); seleccionar(""); filtrar(""); avisar("")
        }}>
          <option value="">Selecciona el examen</option>
          {EXAMENES.map(e => <option key={e}>{e}</option>)}
        </select>
      </label>
      <label>Simulador
        <select disabled={!examen || ocupado} value={id} onChange={e => {seleccionar(e.target.value); avisar("")}}>
          <option value="">Todo el banco del examen</option>
          {destinos.filter(s => s.examen === examen).map(s =>
            <option key={s.id} value={s.id}>{s.titulo} ({s.cantidad})</option>)}
        </select>
      </label>
      <label>Área
        <select disabled={!examen || ocupado} value={area} onChange={e => {filtrar(e.target.value); avisar("")}}>
          <option value="">Todas las áreas</option>
          {areas.map(a => <option key={a}>{a}</option>)}
        </select>
      </label>
      <button className={ui.guardar} disabled={!examen || ocupado} onClick={descargar}>
        {ocupado ? "Preparando…" : "Descargar JSON"}
      </button>
    </div>
    <p role="status">{mensaje}</p>
  </section>
}
