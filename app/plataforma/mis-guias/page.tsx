"use client";

import { useEffect, useState } from "react";
import { useUser, useClerk } from "@clerk/nextjs";
import Link from "next/link";
import styles from "./MisGuias.module.css";

interface GuiaAdquirida {
  _id: string;
  titulo: string;
  slug: string;
  imagen: string;
  examen: string;
  categoria: string;
  paginas: number;
  fechaAdquisicion: string;
  fechaExpiracion: string;
  vigente: boolean;
}

export default function MisGuiasPage() {
  const { isSignedIn, isLoaded, user } = useUser();
  const { openSignIn } = useClerk();

  const [guias, setGuias] = useState<GuiaAdquirida[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const usuarioId = user?.id;

  useEffect(() => {
    if (!isLoaded) return;

    setGuias([]);
    setError("");

    if (!isSignedIn) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    const cargarGuias = async () => {
      try {
        setLoading(true);

        const res = await fetch(
          "/api/usuario/mis-guias",
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );

        const data = await res.json();

        if (!res.ok) {
          throw new Error(
            data.error || "No se pudieron obtener tus guías"
          );
        }

        setGuias(data.guias || []);

      } catch (error) {
        if (controller.signal.aborted) return;

        setError(
          error instanceof Error
            ? error.message
            : "Ocurrió un error al cargar tus guías"
        );

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    cargarGuias();

    return () => controller.abort();

  }, [isLoaded, isSignedIn, usuarioId]);

  // FORMATEAR FECHAS

  const formatoFecha = (fecha: string) => {
    return new Date(fecha).toLocaleDateString("es-MX", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  // CALCULAR DÍAS RESTANTES

  const diasRestantes = (fecha: string) => {
    const diferencia =
      new Date(fecha).getTime() - Date.now();

    return Math.max(
      0,
      Math.ceil(diferencia / (1000 * 60 * 60 * 24))
    );
  };

  // ORDENAR GUÍAS

  const guiasOrdenadas = [...guias].sort((a, b) => {
    if (a.vigente !== b.vigente) {
      return Number(b.vigente) - Number(a.vigente);
    }

    return (
      new Date(b.fechaAdquisicion).getTime() -
      new Date(a.fechaAdquisicion).getTime()
    );
  });

  return (
    <main className={styles.container}>

      {/* ENCABEZADO */}

      <div className={styles.header}>
        <h2>Mis Guías</h2>

        <p>
          Aquí encontrarás las guías de estudio que has
          adquirido. Consulta la vigencia de tu acceso
          y descarga tu material de preparación para
          continuar estudiando.
        </p>
      </div>

      {/* CARGANDO */}

      {(!isLoaded || loading) && (
        <div className={styles.emptyState}>
          <div className={styles.spinner} />

          <p>Cargando tus guías...</p>
        </div>
      )}

      {/* USUARIO SIN SESIÓN */}

      {isLoaded && !loading && !isSignedIn && (
        <div className={styles.emptyState}>

          <div className={styles.emptyIcon}>
            <svg
              width="40"
              height="40"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect
                x="3"
                y="11"
                width="18"
                height="11"
                rx="2"
              />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>

          <h3>Inicia sesión para consultar tus guías</h3>

          <p>
            Accede a tu cuenta para visualizar y descargar
            tus materiales adquiridos.
          </p>

          <button
            type="button"
            className={styles.primaryButton}
            onClick={() => openSignIn()}
          >
            Iniciar sesión
          </button>

        </div>
      )}

      {/* ERROR */}

      {!loading && isSignedIn && error && (
        <div className={styles.errorState}>
          <p>{error}</p>

          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => window.location.reload()}
          >
            Volver a intentar
          </button>
        </div>
      )}

      {/* SIN GUÍAS */}

      {!loading &&
        isSignedIn &&
        !error &&
        guias.length === 0 && (

          <div className={styles.emptyState}>

            <div className={styles.emptyIcon}>
              <svg
                width="40"
                height="40"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
                <path d="M8 7h8M8 11h6" />
              </svg>
            </div>

            <h3>Todavía no tienes guías adquiridas</h3>

            <p>
              Explora nuestros materiales de estudio y
              comienza a prepararte para tu próximo examen.
            </p>

            <Link
              href="/guias"
              className={styles.primaryButton}
            >
              Explorar guías
            </Link>

          </div>

        )}

      {/* LISTADO DE GUÍAS */}

      {!loading &&
        isSignedIn &&
        !error &&
        guias.length > 0 && (

          <div className={styles.guidesList}>

            {guiasOrdenadas.map((guia) => {

              const dias = diasRestantes(
                guia.fechaExpiracion
              );

              const vigente =
                guia.vigente && dias > 0;

              return (
                <article
                  key={guia._id}
                  className={styles.guideCard}
                >

                  {/* PORTADA */}

                  <div className={styles.coverContainer}>

                    <img
                      src={guia.imagen}
                      alt={guia.titulo}
                      className={styles.cover}
                    />

                  </div>

                  {/* INFORMACIÓN */}

                  <div className={styles.guideInfo}>

                    <div className={styles.statusContainer}>

                      <span
                        className={
                          vigente
                            ? styles.activeStatus
                            : styles.expiredStatus
                        }
                      >
                        <span className={styles.statusDot} />

                        {vigente
                          ? "Acceso vigente"
                          : "Acceso vencido"}
                      </span>

                    </div>

                    <h3>{guia.titulo}</h3>

                    <div className={styles.metadata}>
                      <span>{guia.categoria}</span>
                      <span>·</span>
                      <span>{guia.paginas} páginas</span>
                      <span>·</span>
                      <span>PDF</span>
                    </div>

                    <div className={styles.expiration}>

                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect
                          x="3"
                          y="5"
                          width="18"
                          height="16"
                          rx="2"
                        />
                        <path d="M16 3v4M8 3v4M3 10h18" />
                      </svg>

                      <p>
                        {vigente
                          ? "Disponible hasta el "
                          : "Acceso vencido el "}

                        <strong>
                          {formatoFecha(
                            guia.fechaExpiracion
                          )}
                        </strong>
                      </p>

                    </div>

                    {vigente ? (

                      <p
                        className={
                          dias <= 5
                            ? styles.warningDays
                            : styles.remainingDays
                        }
                      >
                        {dias}{" "}
                        {dias === 1
                          ? "día restante"
                          : "días restantes"}{" "}
                        de acceso
                      </p>

                    ) : (

                      <p className={styles.expiredMessage}>
                        Renueva tu acceso para volver a
                        descargar esta guía.
                      </p>

                    )}

                  </div>

                  {/* BOTONES */}

                  <div className={styles.actions}>

                    {vigente ? (

                      <a
                        href={`/api/guias/${guia._id}/descargar`}
                        className={styles.primaryButton}
                        download
                      >

                        <svg
                          width="19"
                          height="19"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M12 3v12" />
                          <path d="m7 10 5 5 5-5" />
                          <path d="M4 17v4h16v-4" />
                        </svg>

                        Descargar PDF

                      </a>

                    ) : (

                      <Link
                        href={`/guias/${guia.slug}`}
                        className={styles.primaryButton}
                      >
                        Renovar acceso
                      </Link>

                    )}

                    <Link
                      href={`/guias/${guia.slug}`}
                      className={styles.secondaryButton}
                    >
                      Ver detalles
                    </Link>

                  </div>

                </article>
              );
            })}

          </div>

        )}

    </main>
  );
}