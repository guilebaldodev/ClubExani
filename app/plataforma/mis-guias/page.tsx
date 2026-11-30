"use client";

import { useEffect, useState } from "react";
import { useUser, useClerk } from "@clerk/nextjs";
import Link from "next/link";

import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Download,
  LockKeyhole,
} from "lucide-react";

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

        const res = await fetch("/api/usuario/mis-guias", {
          cache: "no-store",
          signal: controller.signal,
        });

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
    <main className={styles.page}>
      <div className={styles.container}>

        {/* NAVEGACIÓN SUPERIOR */}

        <nav className={styles.topNavigation}>
          <Link href="/plataforma/mis-simuladores" className={styles.backLink}>
            <ArrowLeft size={18} />
            Ir a mis simuladores
          </Link>

          <Link href="/plataforma/resultados" className={styles.backLink}>
            Ir a mis resultados
            <ArrowRight size={18} />
          </Link>
        </nav>

        {/* ENCABEZADO */}

        <div className={styles.header}>
          <div className={styles.headerText}>
            <h1>Mis guías</h1>
            <p>
              Consulta y descarga tus materiales de estudio
              para continuar con tu preparación.
            </p>
          </div>

          <Link href="/guias" className={styles.exploreButton}>
            Catálogo de guías
            <ArrowRight size={18} />
          </Link>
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
              <LockKeyhole size={36} strokeWidth={1.7} />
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
                <BookOpen size={38} strokeWidth={1.7} />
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
                        <CalendarDays
                          size={18}
                          strokeWidth={1.7}
                        />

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
                          <Download size={18} />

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

      </div>
    </main>
  );
}