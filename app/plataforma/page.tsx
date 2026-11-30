"use client";

import { useUserStore } from "@/stores/userStore";
import { useDashboardStore } from "@/stores/progessStore";
import { useClerk, useUser } from "@clerk/nextjs";
import Link from "next/link";

import {
  ClipboardCheck,
  BookOpen,
  BarChart3,
  ArrowRight,
  Clock,
  CheckCircle2,
  XCircle,
  Target,
  CalendarDays,
  ClipboardList,
  LogIn,
} from "lucide-react";

import style from "./curso.module.css";

const tools = [
  {
    title: "Mis simuladores",
    description: "Practica y prepárate para tu examen.",
    href: "/plataforma/mis-simuladores",
    icon: ClipboardCheck,
    color: "blue",
  },
  {
    title: "Mis guías",
    description: "Consulta tus materiales de estudio.",
    href: "/plataforma/mis-guias",
    icon: BookOpen,
    color: "green",
  },
  {
    title: "Mis resultados",
    description: "Consulta tu historial y desempeño.",
    href: "/plataforma/resultados",
    icon: BarChart3,
    color: "purple",
  },
];

const CourseHome = () => {
  const { openSignIn } = useClerk();
  const { isSignedIn, isLoaded } = useUser();
  const { nombre } = useUserStore();
  const { stats, lastProgress } = useDashboardStore();

  const date = new Intl.DateTimeFormat("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  const totalSimulations = isSignedIn
    ? stats?.totalSimulations ?? 0
    : 0;

  const totalTime = isSignedIn
    ? stats?.totalTime ?? 0
    : 0;

  const totalScore = isSignedIn
    ? stats?.totalScore ?? 0
    : 0;

  const totalPossible = isSignedIn
    ? stats?.totalPossible ?? 0
    : 0;

  const totalErrors = Math.max(
    0,
    totalPossible - totalScore
  );

  const average = isSignedIn
    ? stats?.average ?? 0
    : 0;

  const statistics = [
    {
      title: "Simulaciones",
      value: totalSimulations,
      icon: ClipboardList,
      color: "blue",
    },
    {
      title: "Horas de práctica",
      value: (totalTime / 3600).toFixed(1),
      icon: Clock,
      color: "yellow",
    },
    {
      title: "Aciertos",
      value: totalScore,
      icon: CheckCircle2,
      color: "green",
    },
    {
      title: "Errores",
      value: totalErrors,
      icon: XCircle,
      color: "red",
    },
    {
      title: "Promedio acumulado",
      value: `${average.toFixed(0)}%`,
      icon: Target,
      color: "purple",
    },
  ];

  return (
    <main className={style.dashboard}>
      <div className={style["dashboard-container"]}>

        {/* BIENVENIDA */}

        <section className={style["welcome-banner"]}>
          <div className={style["welcome-content"]}>
            <div
              className={style["welcome-date"]}
              suppressHydrationWarning
            >
              <CalendarDays size={17} />
              <span>{date}</span>
            </div>

            <h1>
              {isSignedIn
                ? `¡Hola de nuevo${nombre ? `, ${nombre}` : ""}!`
                : "¡Bienvenido a Simulandum!"}
            </h1>

            <p>
              {isSignedIn
                ? "Continúa tu preparación y sigue avanzando hacia tu próximo examen."
                : "Prepárate para tu próximo examen con simuladores y guías de estudio."}
            </p>

            <div className={style["welcome-actions"]}>
              {isLoaded && !isSignedIn ? (
                <button
                  type="button"
                  onClick={() => openSignIn()}
                  className={style["welcome-button"]}
                >
                  <LogIn size={18} />
                  Iniciar sesión
                </button>
              ) : (
                <Link
                  href="/simuladores"
                  className={style["welcome-button"]}
                >
                  Explorar simuladores
                  <ArrowRight size={18} />
                </Link>
              )}
            </div>
          </div>

          <div
            className={style["welcome-decoration"]}
            aria-hidden="true"
          >
            <BookOpen size={150} strokeWidth={1} />
          </div>
        </section>

        {/* ACCESOS RÁPIDOS */}

        <section className={style.section}>
          <div className={style["section-heading"]}>
            <h2>Mis materiales</h2>
          </div>

          <div className={style["tools-grid"]}>
            {tools.map((tool) => {
              const Icon = tool.icon;

              const content = (
                <>
                  <div
                    className={`${style["tool-icon"]} ${style[tool.color]}`}
                  >
                    <Icon size={28} />
                  </div>

                  <h3>{tool.title}</h3>

                  <p>{tool.description}</p>

                  <div
                    className={`${style["tool-action"]} ${style[tool.color]}`}
                  >
                    <span>Acceder</span>
                    <ArrowRight size={19} />
                  </div>
                </>
              );

              return isSignedIn ? (
                <Link
                  key={tool.title}
                  href={tool.href}
                  className={style["tool-card"]}
                >
                  {content}
                </Link>
              ) : (
                <button
                  key={tool.title}
                  type="button"
                  disabled={!isLoaded}
                  onClick={() => openSignIn()}
                  className={style["tool-card"]}
                >
                  {content}
                </button>
              );
            })}
          </div>
        </section>

        {/* ESTADÍSTICAS */}

        <section className={style.section}>
          <div className={style["section-heading"]}>
            <h2>Tu progreso</h2>
          </div>

          <div className={style["stats-grid"]}>
            {statistics.map((stat) => {
              const Icon = stat.icon;

              return (
                <article
                  key={stat.title}
                  className={style["stat-card"]}
                >
                  <div
                    className={`${style["stat-icon"]} ${style[stat.color]}`}
                  >
                    <Icon size={22} />
                  </div>

                  <strong>{stat.value}</strong>

                  <span>{stat.title}</span>
                </article>
              );
            })}
          </div>
        </section>

        {/* ÚLTIMAS SIMULACIONES */}

        <section className={style["history-card"]}>
          <div className={style["history-heading"]}>
            <h2>Últimas simulaciones</h2>

            {isSignedIn && (
              <Link
                href="/plataforma/resultados"
                className={style["history-link"]}
              >
                Ver historial
                <ArrowRight size={17} />
              </Link>
            )}
          </div>

          {!isLoaded ? (
            <div className={style["empty-state"]}>
              <p>Cargando tus resultados...</p>
            </div>
          ) : !isSignedIn ? (
            <div className={style["empty-state"]}>
              <div className={style["empty-icon"]}>
                <LogIn size={32} />
              </div>

              <h3>Consulta tu progreso</h3>

              <p>
                Inicia sesión para consultar tus simulaciones
                y resultados.
              </p>

              <button
                type="button"
                onClick={() => openSignIn()}
                className={style["primary-button"]}
              >
                Iniciar sesión
              </button>
            </div>
          ) : (lastProgress?.length ?? 0) > 0 ? (
            <div className={style["table-container"]}>
              <table className={style["history-table"]}>
                <thead>
                  <tr>
                    <th>Examen</th>
                    <th className={style.center}>
                      Aciertos
                    </th>
                    <th className={style.right}>
                      Duración
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {lastProgress.slice(0, 3).map((sim, index) => (
                    <tr key={index}>
                      <td>
                        <div className={style["exam-name"]}>
                          <div className={style["exam-icon"]}>
                            <ClipboardCheck size={19} />
                          </div>

                          <span>
                            {sim.simulatorId?.titulo ??
                              "Simulador no disponible"}
                          </span>
                        </div>
                      </td>

                      <td className={style.center}>
                        <span className={style["score-value"]}>
                          {sim.score}/{sim.totalScore}
                        </span>
                      </td>

                      <td className={style.right}>
                        {Math.round(sim.time / 60)} min
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className={style["empty-state"]}>
              <div className={style["empty-icon"]}>
                <ClipboardList size={34} />
              </div>

              <h3>Aún no tienes simulaciones</h3>

              <p>
                Comienza a practicar y consulta aquí
                tus resultados.
              </p>

              <Link
                href="/plataforma/mis-simuladores"
                className={style["primary-button"]}
              >
                Ir a mis simuladores
              </Link>
            </div>
          )}
        </section>

      </div>
    </main>
  );
};

export default CourseHome;