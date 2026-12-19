"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { guardar } from "./guardar"
import Exportar from "./Exportar"
import Reactivo from "@/app/ui/course/Reactivo"
import MathQuestion from "@/app/ui/shared/RenderHtml"
import styles from "@/app/plataforma/simulador/simulator.module.css"
import ui from "./importador.module.css"
import { formato, validar, limite, type Destino } from "./validar"

export default function Importador({ destinos, children }: { destinos: Destino[]; children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [modo, cambiarModo] = useState<"agregar" | "reemplazar">("agregar")
  const base = "/panel-de-control/preguntas/json/"
  const exportando = pathname === base + "exportar"
  const [id, elegir] = useState("")
  const [seleccion, marcar] = useState<number>()
  const [opciones, cambiar] = useState(3)
  const [anterior, recordar] = useState<{ item: typeof lista[number]; indice: number }>()
  const [lista, cargar] = useState<ReturnType<typeof validar>>([])
  const [i, ir] = useState(0)
  const [mensaje, avisar] = useState("")
  const [ocupado, esperar] = useState(false)
  const s = destinos.find(d => d.id === id)
  const p = lista[i]

  useEffect(() => {
    const destino = new URLSearchParams(window.location.search).get("simulador")
    if (destino) elegir(destino)
  }, [])

  function limpiar() {
    cargar([]); ir(0); avisar(""); recordar(undefined); marcar(undefined)
  }

  async function leer(file: File) {
    if (!s) return
    limpiar()
    esperar(true)
    try {
      if (file.size > limite) throw Error("El archivo supera los 500 KB.")
      const contenido = await file.text()
      cargar(validar(contenido, s.areas))

    } catch (e) { avisar((e as Error).message) }
    finally { esperar(false) }
  }

  function navegar(indice: number) {
    ir(indice)
    marcar(undefined)
    avisar("")
  }

  function quitar() {
    if (!p || ocupado) return
    recordar({ item: p, indice: i })
    cargar(lista.filter((_, indice) => indice !== i))
    navegar(Math.max(0, Math.min(i, lista.length - 2)))
  }

  function deshacer() {
    if (!anterior) return
    const copia = lista.slice()
    copia.splice(anterior.indice, 0, anterior.item)
    cargar(copia)
    navegar(anterior.indice)
    recordar(undefined)
  }

  async function enviar(operacion: "agregar" | "reemplazar" | "vaciar" = modo) {
    if (!s || ocupado || (operacion !== "vaciar" && !lista.length)) return
    const nuevoTotal = operacion === "vaciar" ? 0 : operacion === "reemplazar" ? lista.length : s.cantidad + lista.length
    if (operacion === "agregar") {
      if (!confirm(`¿Registrar ${lista.length} preguntas en ${s.examen} · ${s.titulo}? Total: ${nuevoTotal}.`)) return
    } else {
      const palabra = operacion === "vaciar" ? "VACIAR" : "REEMPLAZAR"
      const aviso = `${s.examen} · ${s.titulo}\n${s.cantidad} preguntas actuales → ${nuevoTotal} preguntas activas.\nSe conservarán el historial y las compras. ${operacion === "vaciar" ? "No se podrán iniciar nuevos exámenes hasta importar preguntas." : "El lote anterior se retirará solo si el nuevo se guarda completo."}\nEscribe ${palabra} para confirmar.`
      if (prompt(aviso) !== palabra) return
    }
    esperar(true)
    try {
      const r = await guardar(id, s.cantidad, JSON.stringify(lista), operacion, s.revision, operacion === "agregar" ? undefined : id)
      if (r.error) return avisar(r.error)
      limpiar(); elegir(""); cambiarModo("agregar")
      router.refresh()
      avisar(s.titulo + " · Operación completa. Total de preguntas: " + r.total)
    } catch { avisar("No hubo confirmación. Recarga y comprueba el total.") }
    finally { esperar(false) }
  }

  const vista = p && formato(p)
  const plantilla = [{
    pregunta: "", imagen: "", area: s?.areas[0], origen: "IA",
    respuestas: Array.from({ length: opciones }, (_, j) => ({
      texto: "", imagen: "", esCorrecta: j === 0, explicacion: "", imagenExplicacion: ""
    }))
  }]

  return <main className={ui.pagina}>
    {children}
    <div className={ui.tarjeta}>
      <nav className={ui.tabs} aria-label="Gestión de preguntas">
        {[["importar","Importar preguntas"],["exportar","Exportar preguntas"]].map(([ruta, titulo]) =>
          <Link key={ruta} href={base+ruta} aria-current={pathname === base+ruta ? "page" : undefined}>
            {titulo}{ruta === "importar" && lista.length > 0 ? " ("+lista.length+")" : ""}
          </Link>)}
      </nav>
      {exportando ? <Exportar destinos={destinos} /> : <>
      <p>Selecciona el simulador y carga el JSON. Puedes registrar todas las preguntas o quitar las que no quieras incluir.</p>
      <div className={ui.barra}>
        <label>Simulador de destino
          <select disabled={ocupado} value={id} onChange={e => { limpiar(); cambiarModo("agregar"); elegir(e.target.value) }}>
            <option value="">Selecciona un simulador</option>
            {destinos.map(d => <option key={d.id} value={d.id}>{d.examen} · {d.titulo} ({d.cantidad})</option>)}
          </select>
        </label>
        {s && <label>Opciones por plantilla
          <select value={opciones} onChange={e => cambiar(Number(e.target.value))}>
            {[3,4,5].map(n => <option key={n}>{n}</option>)}
          </select>
        </label>}
      </div>
      {s && <>
        <div className={ui.barra}>
          <label>Operación
            <select value={modo} disabled={ocupado} onChange={e => cambiarModo(e.target.value === "reemplazar" ? "reemplazar" : "agregar")}>
              <option value="agregar">Agregar al banco actual</option>
              <option value="reemplazar">Reemplazar todo el banco</option>
            </select>
          </label>
          {s.cantidad > 0 && <>
            <a href={"/panel-de-control/preguntas/json/descarga?" + new URLSearchParams({examen:s.examen, simulador:s.id})}>Exportar banco actual</a>
            <button className={ui.quitar} disabled={ocupado} onClick={() => enviar("vaciar")}>Vaciar simulador</button>
          </>}
        </div>
        {modo === "reemplazar" && <p>El JSON sustituirá las preguntas activas de este simulador. Las preguntas compartidas seguirán disponibles en los demás simuladores.</p>}
        <div className={ui.barra}>
          <a download="preguntas.json" href={"data:application/json;charset=utf-8," + encodeURIComponent(JSON.stringify(plantilla, null, 2))}>Descargar plantilla JSON</a>
          <label>Archivo JSON (500 KB máximo)
            <input type="file" key={id} disabled={ocupado} accept=".json"
              onChange={e => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void leer(f) }} />
          </label>
        </div>
        <details>
          <summary>Formato, imágenes y fórmulas</summary>
          <p>Áreas: {s.areas.join(", ")}. Origen: IA o Examen. Usa de 3 a 5 opciones y una sola correcta.</p>
          <p>En imagen e imagenExplicacion coloca una URL HTTPS o una ruta del sitio. Deja el campo vacío si no aplica. Una opción puede llevar solo imagen.</p>
          <p>Escribe $x^2$ en línea o $$x^2$$ en bloque. En JSON duplica las barras de LaTeX, por ejemplo <code>{String.raw`$\\frac{1}{2}$`}</code>.</p>
        </details>
        <div className={ui.barra}>
          <strong>{modo === "reemplazar" ? `${s.cantidad} actuales → ${lista.length} reactivos` : `${s.cantidad} actuales + ${lista.length} nuevos = ${s.cantidad + lista.length} reactivos`}</strong>
          {anterior && <button disabled={ocupado} onClick={deshacer}>Deshacer eliminación</button>}
        </div>
      </>}
      <p role="status">{ocupado ? "Procesando…" : mensaje}</p>
      {s && p && vista && <section key={JSON.stringify([i,p.pregunta,p.imagen])}>
        <div className={styles["simulator-titles"]}>
          <div className={styles["simulator-header"]}>
            <h3>{s.titulo}</h3><p>Pregunta {i+1} de {lista.length}</p>
          </div>
        </div>
        <Reactivo {...vista} seleccion={seleccion} elegir={j => marcar(j)} />
        <div className={ui.explicaciones}>
          <h3>Respuesta correcta y explicaciones</h3>
          <p>{p.area} · {p.origen}</p>
          {vista.respuestas.map((r,j) => <div key={j} className={r.esCorrecta ? ui.correcta : undefined}>
            <strong>{String.fromCharCode(65+j)} {r.esCorrecta && "· Correcta"}</strong>
            <MathQuestion html={r.explicacion} />
          </div>)}
        </div>
        <div className={ui.barra}>
          <button disabled={!i || ocupado} onClick={() => navegar(i-1)}>Anterior</button>
          <button disabled={i+1 === lista.length || ocupado} onClick={() => navegar(i+1)}>Siguiente</button>
          <button className={ui.quitar} disabled={ocupado} onClick={quitar}>Quitar del lote</button>
          <button className={ui.guardar} disabled={ocupado} onClick={() => enviar()}>
            {modo === "reemplazar" ? "Reemplazar con" : "Registrar"} {lista.length} {lista.length === 1 ? "pregunta" : "preguntas"}
          </button>
        </div>
      </section>}
      </>}
    </div>
  </main>
}

