"use client";

import Link from "next/link";
import Image from "next/image";
import { useUser, useClerk } from "@clerk/nextjs";
import { useUserStore } from "@/stores/userStore";

import {
  ArrowLeft,
  ArrowRight,
  ClipboardList,
  Clock,
  Layers,
  Play,
  ShoppingCart,
  LogIn,
  Info,
} from "lucide-react";

import styles from "./simulators.module.css";

// FORMATEAR DURACIÓN

const formatearDuracion = (minutos: number): string => {
  const horas = Math.floor(minutos / 60);
  const minutosRestantes = minutos % 60;

  if (horas === 0) {
    return `${minutos} ${minutos === 1 ? "minuto" : "minutos"}`;
  }

  const textoHoras = `${horas} ${horas === 1 ? "hora" : "horas"}`;

  if (minutosRestantes === 0) {
    return textoHoras;
  }

  return `${textoHoras} ${minutosRestantes} ${
    minutosRestantes === 1 ? "minuto" : "minutos"
  }`;
};

const Page = () => {
  const { isSignedIn, isLoaded } = useUser();
  const { openSignIn } = useClerk();
  const { simuladoresCanjeados } = useUserStore();

  const simuladores = simuladoresCanjeados ?? [];

  return (
    <main className={styles.page}>
      <div className={styles.container}>

        {/* NAVEGACIÓN SUPERIOR */}

        <div className={styles.topNavigation}>
          <Link
            href="/plataforma"
            className={styles.backLink}
          >
            <ArrowLeft size={18} />
            Volver a mi panel
          </Link>

          <Link
            href="/plataforma/mis-guias"
            className={styles.backLink}
          >
            Ir a mis guías
            <ArrowRight size={18} />
          </Link>
        </div>

        {/* ENCABEZADO */}

        <section className={styles.header}>
          <div className={styles.headerText}>
            <h1>Mis simuladores</h1>

            <p>
              Accede a tus simuladores y continúa con
              tu preparación.
            </p>
          </div>

          <Link
            href="/simuladores"
            className={styles.exploreButton}
          >
            Catálogo de simuladores
            <ArrowRight size={18} />
          </Link>
        </section>

        {/* CARGANDO */}

        {!isLoaded ? (
          <div className={styles.emptyState}>
            <div className={styles.spinner} />
            <p>Cargando tus simuladores...</p>
          </div>

        ) : !isSignedIn ? (

          /* USUARIO SIN SESIÓN */

          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>
              <LogIn size={36} strokeWidth={1.7} />
            </div>

            <h3>Accede a tus simuladores</h3>

            <p>
              Inicia sesión para consultar tus simuladores
              adquiridos y continuar practicando.
            </p>

            <button
              type="button"
              className={styles.primaryButton}
              onClick={() => openSignIn()}
            >
              Iniciar sesión
            </button>
          </div>

        ) : simuladores.length === 0 ? (

          /* SIN SIMULADORES */

          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>
              <ClipboardList
                size={38}
                strokeWidth={1.7}
              />
            </div>

            <h3>Aún no tienes simuladores</h3>

            <p>
              Explora los simuladores disponibles y
              comienza a prepararte para tu próximo examen.
            </p>

            <Link
              href="/simuladores"
              className={styles.primaryButton}
            >
              Explorar simuladores
              <ArrowRight size={17} />
            </Link>
          </div>

        ) : (

          /* SIMULADORES ADQUIRIDOS */

          <section className={styles.simulatorsSection}>
            <div className={styles.simulatorsGrid}>
              {simuladores.map((sim) => {
                const simulador = sim.simuladorId;

                if (!simulador) return null;

                const intentos = Math.max(
                  0,
                  sim.uso_justo
                );

                const tieneIntentos = intentos > 0;

                return (
                  <article
                    key={simulador._id}
                    className={styles.simulatorCard}
                  >

                    {/* PORTADA */}

                    <div className={styles.coverContainer}>
                      <Image
                        src={simulador.imagen}
                        alt={simulador.titulo}
                        fill
                        sizes="(max-width: 500px) 90vw, (max-width: 750px) 45vw, 300px"
                        className={styles.cover}
                      />
                    </div>

                    {/* INFORMACIÓN */}

                    <div className={styles.cardContent}>
                      <h3>{simulador.titulo}</h3>

                      <div className={styles.metadata}>

                        {/* PREGUNTAS */}

                        <div className={styles.metadataItem}>
                          <ClipboardList size={17} />

                          <span>
                            {simulador.totalPreguntas} preguntas
                          </span>
                        </div>

                        {/* DURACIÓN */}

                        <div className={styles.metadataItem}>
                          <Clock size={17} />

                          <span>
                            {formatearDuracion(simulador.tiempo)}
                          </span>
                        </div>

                        {/* INTENTOS */}

                        <div className={styles.metadataItem}>
                          <Layers size={17} />

                          <span>
                            {intentos}{" "}
                            {intentos === 1
                              ? "intento disponible"
                              : "intentos disponibles"}
                          </span>
                        </div>

                      </div>

                      {/* BOTONES */}

                      <div className={styles.actions}>
                        {tieneIntentos ? (
                          <Link
                            href={`/plataforma/simular/${simulador._id}`}
                            className={styles.primaryButton}
                          >
                            <Play size={17} />
                            Comenzar simulación
                          </Link>
                        ) : (
                          <Link
                            href={`/simuladores/${simulador.slug || simulador._id}`}
                            className={styles.primaryButton}
                          >
                            <ShoppingCart size={17} />
                            Comprar más intentos
                          </Link>
                        )}

                        <Link
                          href={`/simuladores/${simulador.slug || simulador._id}`}
                          className={styles.secondaryButton}
                        >
                          <Info size={17} />
                          Ver detalles
                        </Link>
                      </div>

                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

      </div>
    </main>
  );
};

export default Page;