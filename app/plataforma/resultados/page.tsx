"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect } from "react";
import { useClerk, useUser } from "@clerk/nextjs";
import { useDashboardStore } from "@/stores/progessStore";

import {
  ArrowLeft,
  ArrowRight,
  ClipboardList,
  ClipboardCheck,
  Clock,
  CheckCircle2,
  XCircle,
  LogIn,
  FileText,
} from "lucide-react";

import styles from "./results.module.css";

const ResultsPage = () => {
  const { lastProgress } = useDashboardStore();
  const { isSignedIn, isLoaded } = useUser();
  const { openSignIn } = useClerk();

  const results = isSignedIn ? lastProgress ?? [] : [];

  useEffect(() => {
    localStorage.removeItem("lastSimulatorData");
  }, []);

  return (
    <main className={styles.page}>
      <div className={styles.container}>

        {/* NAVEGACIÓN SUPERIOR */}

        <div className={styles["top-navigation"]}>
          <Link
            href="/plataforma/mis-guias"
            className={styles["back-link"]}
          >
            <ArrowLeft size={18} />
            Ir a mis guías
          </Link>

          <Link
            href="/plataforma"
            className={styles["back-link"]}
          >
            Volver a mi panel
            <ArrowRight size={18} />
          </Link>
        </div>

        {/* ENCABEZADO */}

        <section className={styles["results-title"]}>
          <h1>Mis resultados</h1>

          <p>
            Consulta tus últimas simulaciones y revisa
            tu desempeño en cada examen.
          </p>
        </section>

        {/* HISTORIAL */}

        <section className={styles["history-card"]}>
          <div className={styles["history-heading"]}>
            <div className={styles["history-title"]}>
              <div className={styles["history-icon"]}>
                <ClipboardList size={23} />
              </div>

              <h2>Historial de simulaciones</h2>
            </div>

            {isSignedIn && (
              <span className={styles["results-count"]}>
                {results.length}{" "}
                {results.length === 1
                  ? "resultado"
                  : "resultados"}
              </span>
            )}
          </div>

          {!isLoaded ? (
            <div className={styles["empty-state"]}>
              <p>Cargando tus resultados...</p>
            </div>
          ) : !isSignedIn ? (

            /* USUARIO SIN SESIÓN */

            <div className={styles["empty-state"]}>
              <div className={styles["empty-icon"]}>
                <LogIn size={34} />
              </div>

              <h3>Consulta tus resultados</h3>

              <p>
                Inicia sesión para acceder al historial
                de tus simulaciones.
              </p>

              <button
                type="button"
                className={styles["primary-button"]}
                onClick={() => openSignIn()}
              >
                Iniciar sesión
              </button>
            </div>

          ) : results.length === 0 ? (

            /* SIN RESULTADOS */

            <div className={styles["empty-state"]}>
              <div className={styles["empty-icon"]}>
                <ClipboardList size={36} />
              </div>

              <h3>Aún no tienes resultados</h3>

              <p>
                Realiza tu primera simulación y consulta
                aquí tu desempeño.
              </p>

              <Link
                href="/plataforma/mis-simuladores"
                className={styles["primary-button"]}
              >
                Ir a mis simuladores
                <ArrowRight size={17} />
              </Link>
            </div>

          ) : (
            <>

              {/* TABLA PARA COMPUTADORA */}

              <div className={styles["table-container"]}>
                <table className={styles["results-table"]}>
                  <thead>
                    <tr>
                      <th>Examen</th>

                      <th className={styles.center}>
                        Aciertos
                      </th>

                      <th className={styles.center}>
                        Duración
                      </th>

                      <th className={styles.right}>
                        Reporte
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {results.map((progress) => (
                      <tr key={progress._id}>
                        <td>
                          <div className={styles["exam-info"]}>
                            <div className={styles["exam-image"]}>
                              {progress.simulatorId?.imagen ? (
                                <Image
                                  src={progress.simulatorId.imagen}
                                  alt=""
                                  width={46}
                                  height={46}
                                />
                              ) : (
                                <ClipboardCheck size={24} />
                              )}
                            </div>

                            <span>
                              {progress.simulatorId?.titulo ??
                                "Simulador no disponible"}
                            </span>
                          </div>
                        </td>

                        <td className={styles.center}>
                          <span className={styles["score-value"]}>
                            {progress.score}
                            <span className={styles["score-total"]}>
                              /{progress.totalScore}
                            </span>
                          </span>
                        </td>

                        <td className={styles.center}>
                          <div className={styles["time-value"]}>
                            <Clock size={16} />

                            <span>
                              {Math.ceil(progress.time / 60)} min
                            </span>
                          </div>
                        </td>

                        <td className={styles.right}>
                          <Link
                            href={`/plataforma/resultados/${progress._id}`}
                            className={styles["report-button"]}
                          >
                            <FileText size={16} />
                            Ver reporte
                            <ArrowRight size={16} />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* TARJETAS PARA MÓVILES */}

              <div className={styles["mobile-results"]}>
                {results.map((progress) => (
                  <article
                    key={progress._id}
                    className={styles["mobile-card"]}
                  >
                    <div className={styles["exam-info"]}>
                      <div className={styles["exam-image"]}>
                        {progress.simulatorId?.imagen ? (
                          <Image
                            src={progress.simulatorId.imagen}
                            alt=""
                            width={46}
                            height={46}
                          />
                        ) : (
                          <ClipboardCheck size={24} />
                        )}
                      </div>

                      <h3>
                        {progress.simulatorId?.titulo ??
                          "Simulador no disponible"}
                      </h3>
                    </div>

                    <div className={styles["mobile-stats"]}>
                      <div
                        className={`${styles["mobile-stat"]} ${styles.green}`}
                      >
                        <CheckCircle2 size={18} />

                        <div>
                          <strong>{progress.score}</strong>
                          <span>Aciertos</span>
                        </div>
                      </div>

                      <div
                        className={`${styles["mobile-stat"]} ${styles.red}`}
                      >
                        <XCircle size={18} />

                        <div>
                          <strong>
                            {Math.max(
                              0,
                              progress.totalScore - progress.score
                            )}
                          </strong>

                          <span>Errores</span>
                        </div>
                      </div>

                      <div
                        className={`${styles["mobile-stat"]} ${styles.blue}`}
                      >
                        <Clock size={18} />

                        <div>
                          <strong>
                            {Math.ceil(progress.time / 60)} min
                          </strong>

                          <span>Duración</span>
                        </div>
                      </div>
                    </div>

                    <Link
                      href={`/plataforma/resultados/${progress._id}`}
                      className={styles["report-button"]}
                    >
                      <FileText size={17} />
                      Ver reporte
                      <ArrowRight size={17} />
                    </Link>
                  </article>
                ))}
              </div>
            </>
          )}
        </section>

      </div>
    </main>
  );
};

export default ResultsPage;