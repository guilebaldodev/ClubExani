"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import MathQuestion from "@/app/ui/shared/RenderHtml"
import { listarBanco, eliminarBanco } from "./eliminar/acciones"
import type { Destino } from "./validar"
import ui from "./importador.module.css"

type Pregunta = { id: string; resumen: string; area: string; contenidoHTML: string }
const porPagina = 15

export default function Eliminar({ destinos }: { destinos: Destino[] }) {
  const router = useRouter()
  const [id, elegir] = useState("")
  const [preguntas, cargar] = useState<Pregunta[]>([])
  const [version, actualizarVersion] = useState("")
  const [seleccion, marcar] = useState<string[]>([])
  const [pagina, ir] = useState(1)
  const [mensaje, avisar] = useState("")
  const [ocupado, esperar] = useState(false)
  const [confirmacion, confirmar] = useState<{ modo: "seleccion" | "todas"; ids: string[]; cantidad: number } | null>(null)
  const solicitud = useRef(0)
  const simulador = destinos.find(d => d.id === id)
  const paginas = Math.max(1, Math.ceil(preguntas.length / porPagina))
  const visibles = preguntas.slice((pagina-1)*porPagina, pagina*porPagina)
  const todas = preguntas.length > 0 && seleccion.length === preguntas.length

  async function cargarBanco(destino: string, conservarMensaje = false) {
    const token = ++solicitud.current
    elegir(destino); cargar([]); marcar([]); actualizarVersion(""); ir(1)
    confirmar(null)
    if (!conservarMensaje) avisar("")
    if (!destino) { esperar(false); return }
    esperar(true)
    try {
      const r = await listarBanco(destino)
      if (token !== solicitud.current) return
      if (r.error || !r.preguntas || !r.version) { avisar(r.error || "No se pudo cargar el banco."); return }
      cargar(r.preguntas); actualizarVersion(r.version)
    } catch { if (token === solicitud.current) avisar("No se pudo consultar el banco.") }
    finally { if (token === solicitud.current) esperar(false) }
  }

  useEffect(() => {
    const destino = new URLSearchParams(window.location.search).get("simulador")
    if (destino) void cargarBanco(destino)
    return () => { solicitud.current++ }
  }, [])

  function solicitar(modo: "seleccion" | "todas", ids: string[] = seleccion) {
    if (ocupado || !version) return
    const cantidad = modo === "todas" ? preguntas.length : ids.length
    if (!cantidad) return
    if (modo === "seleccion" && cantidad > 1000) { avisar("Selecciona como máximo 1000 preguntas o utiliza Eliminar todas."); return }
    confirmar({ modo, ids: ids.slice(), cantidad })
  }

  async function ejecutar() {
    if (!confirmacion || ocupado || !simulador) return
    const { modo, ids } = confirmacion
    confirmar(null); esperar(true); avisar("")
    try {
      const r = await eliminarBanco(id, modo, ids, version, "ELIMINAR")
      if (r.error) { avisar(r.error); await cargarBanco(id, true); return }
      avisar(`Retiradas: ${(r.eliminadas ?? 0) + (r.archivadas ?? 0) + (r.desvinculadas ?? 0)}. Eliminadas definitivamente: ${r.eliminadas ?? 0}. Archivadas por protección: ${r.archivadas ?? 0}. Compartidas, solo desvinculadas: ${r.desvinculadas ?? 0}. Total restante: ${r.total}.`)
      router.refresh()
      await cargarBanco(id, true)
    } catch {
      avisar("No hubo confirmación del servidor. Revisa el total antes de reintentar.")
      await cargarBanco(id, true)
    } finally { esperar(false) }
  }

  return <section>
    <p>Selecciona un simulador y elimina preguntas individuales, varias o el banco completo.</p>
    <div className={ui.barra}>
      <label>Simulador
        <select value={id} disabled={ocupado || !!confirmacion} onChange={e => void cargarBanco(e.target.value)}>
          <option value="">Selecciona un simulador</option>
          {destinos.map(s => <option key={s.id} value={s.id}>{s.examen} · {s.titulo} ({s.cantidad})</option>)}
        </select>
      </label>
      {simulador && <button disabled={ocupado || !!confirmacion} onClick={() => void cargarBanco(id)}>Actualizar lista</button>}
    </div>

    <p role="status">{ocupado ? "Procesando…" : mensaje}</p>
    {simulador && version && <>
      <div className={ui.barra}>
        <strong>{preguntas.length} preguntas registradas</strong>
        {preguntas.length > 0 && <a href={"/panel-de-control/preguntas/json/descarga?" + new URLSearchParams({ examen: simulador.examen, simulador: id })}>Exportar antes de eliminar</a>}
      </div>
      {preguntas.length === 0 ? <p>Este simulador no tiene preguntas registradas.</p> : <>
        <div className={ui.barra}>
          <label className={ui.checkBanco}>
            <input type="checkbox" checked={todas} disabled={ocupado || !!confirmacion}
              onChange={e => marcar(e.target.checked ? preguntas.map(p => p.id) : [])} />
            Seleccionar todas ({preguntas.length})
          </label>
          <button className={ui.quitar} disabled={!seleccion.length || ocupado || !!confirmacion}
            onClick={() => solicitar(todas ? "todas" : "seleccion")}>Eliminar selección ({seleccion.length})</button>
          <button className={ui.peligro} disabled={ocupado || !!confirmacion}
            onClick={() => solicitar("todas", [])}>Eliminar todas las preguntas</button>
        </div>
        <div className={ui.listaBanco}>
          {visibles.map((p, i) => <div className={ui.filaBanco} key={p.id}>
            <input type="checkbox" aria-label={"Seleccionar pregunta " + ((pagina-1)*porPagina+i+1)}
              checked={seleccion.includes(p.id)} disabled={ocupado || !!confirmacion}
              onChange={e => {
                const checked = e.target.checked
                marcar(prev => checked ? [...new Set([...prev,p.id])] : prev.filter(x => x !== p.id))
              }} />
            <div className={ui.reactivoBanco}>
              <strong>{(pagina-1)*porPagina+i+1}. {p.resumen || "Pregunta sin resumen"}</strong>
              <small>{p.area}</small>
              <details><summary>Ver enunciado completo</summary><MathQuestion html={p.contenidoHTML} /></details>
            </div>
            <button className={ui.borrarBanco} disabled={ocupado || !!confirmacion}
              onClick={() => solicitar("seleccion", [p.id])}>Eliminar</button>
          </div>)}
        </div>
        <div className={ui.barra}>
          <button disabled={pagina === 1 || ocupado || !!confirmacion} onClick={() => ir(pagina-1)}>Anterior</button>
          <span>Página {pagina} de {paginas} · {seleccion.length} seleccionadas</span>
          <button disabled={pagina === paginas || ocupado || !!confirmacion} onClick={() => ir(pagina+1)}>Siguiente</button>
        </div>
      </>}
    </>}
    {confirmacion && simulador && <div className={ui.confirmarBanco} role="alertdialog" aria-modal="true" aria-labelledby="confirmar-titulo">
      <div>
        <h2 id="confirmar-titulo">¿Eliminar {confirmacion.cantidad} {confirmacion.cantidad === 1 ? "pregunta" : "preguntas"}?</h2>
        <p>{simulador.examen} · {simulador.titulo}</p>
        <p>Las preguntas sin uso ni referencias se eliminarán definitivamente. Las protegidas se archivarán; las compartidas se retirarán solo de este simulador.</p>
        {confirmacion.cantidad === preguntas.length && <p>El simulador quedará vacío hasta que importes preguntas nuevas.</p>}
        <div className={ui.barra}>
          <button autoFocus onClick={() => confirmar(null)}>Cancelar</button>
          <button className={ui.peligro} onClick={() => void ejecutar()}>Confirmar eliminación</button>
        </div>
      </div>
    </div>}
  </section>
}
