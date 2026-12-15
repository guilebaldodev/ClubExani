"use client"

import MathQuestion from "@/app/ui/shared/RenderHtml"
import styles from "@/app/plataforma/simulador/simulator.module.css"

type Props = {
  contenidoHTML: string
  respuestas: { html: string; esCorrecta: boolean }[]
  seleccion?: number
  elegir: (indice: number, correcta: boolean) => void
}

export default function Reactivo({ contenidoHTML, respuestas, seleccion, elegir }: Props) {
  return <>
    <div className={styles["simulator-question"]}>
      <div className={styles["simulator-content"]}>
        <MathQuestion html={contenidoHTML} />
      </div>
    </div>
    <div className={styles["simulator-answers"]}>
      {respuestas.map((respuesta, i) => (
        <div key={i} role="button" tabIndex={0} aria-pressed={seleccion === i}
          className={[styles["simulator-answer"], seleccion === i ? styles.selected : ""].join(" ")}
          onClick={() => elegir(i, respuesta.esCorrecta)}
          onKeyDown={e => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault()
              elegir(i, respuesta.esCorrecta)
            }
          }}>
          <div className={styles["simulator-answer-option"]}>{String.fromCharCode(65+i)}</div>
          <div className={styles["simulator-answer-content"]}>
            <MathQuestion html={respuesta.html} />
          </div>
        </div>
      ))}
    </div>
  </>
}
