
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "../ui/landingPage/LandingHeader";
import Footer from "../ui/landingPage/Footer";
import styles from "./guias.module.css";

import { ORDEN_EXAMENES } from "@/consts/catalogoOrden";
import { generalesPrimero, ordenarExamenes } from "../utils/ordenCatalogo";

interface Guia {
  _id: string;
  titulo: string;
  slug: string;
  examen: string;
  categoria: string;
  imagen: string;
  paginas: number;
  precio: number;
  precio_descuento: number | null;
}

const formatoPrecio = (precio: number) => {
  if (precio === 0) return "Gratis";

  return (
    new Intl.NumberFormat("es-MX", {
      style: "currency",
      currency: "MXN",
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(precio) + " MXN"
  );
};

const normalizar = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

export default function GuiasClient() {
  const [guias, setGuias] = useState<Guia[]>([]);
  const [examen, setExamen] = useState("Todos");
  const [busqueda, setBusqueda] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const filtro = new URLSearchParams(window.location.search).get("examen");
    if (filtro && ORDEN_EXAMENES.includes(filtro)) setExamen(filtro);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const obtenerGuias = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/api/guias/publicas", {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("No se pudieron obtener las guías");
        }

        const data = await response.json();

        setGuias(data.guias || []);
      } catch (error) {
        if (controller.signal.aborted) return;

        setError("Ocurrió un error al cargar las guías.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    obtenerGuias();

    return () => controller.abort();
  }, []);

  const examenes = [
    "Todos",
    ...Array.from(
      new Set(guias.map((guia) => guia.examen))
    ).sort(ordenarExamenes),
  ];

  const guiasFiltradas = guias.filter((guia) => {
    const coincideExamen =
      examen === "Todos" || guia.examen === examen;

    const coincideBusqueda = normalizar(
      `${guia.titulo} ${guia.categoria} ${guia.examen}`
    ).includes(normalizar(busqueda));

    return coincideExamen && coincideBusqueda;
  });

  const grupos = Array.from(
    new Set(guiasFiltradas.map((guia) => guia.examen))
  ).sort(ordenarExamenes);

  return (
    <>
      <Header />

      <main className={styles["catalogo-container"]}>
        <h1 className={styles["catalogo-title"]}>
          Guías de estudio
        </h1>

        <div className={styles["barra-filtros"]}>
          <div className={styles["filtros-examen"]}>
            {examenes.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={examen === item}
                onClick={() => setExamen(item)}
                className={`${styles["filtro"]} ${
                  examen === item
                    ? styles["filtro-activo"]
                    : ""
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className={styles["buscador-container"]}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>

            <input
              type="search"
              placeholder="Buscar guía..."
              aria-label="Buscar guía de estudio"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className={styles["buscador"]}
            />
          </div>
        </div>

        {loading && (
          <div className={styles["estado"]}>
            Cargando guías de estudio...
          </div>
        )}

        {!loading && error && (
          <div className={styles["estado"]}>
            <p>{error}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
            >
              Intentar nuevamente
            </button>
          </div>
        )}

        {!loading && !error && (
          <>
            {guiasFiltradas.length === 0 && (
              <div className={styles["estado"]}>
                <h3>No se encontraron guías</h3>

                <p>Intenta cambiar tu búsqueda.</p>

                <button
                  type="button"
                  onClick={() => {
                    setExamen("Todos");
                    setBusqueda("");
                  }}
                >
                  Limpiar filtros
                </button>
              </div>
            )}

            <div className={styles["catalogo"]}>
              {grupos.map((grupo) => (
                <section
                  key={grupo}
                  className={styles["grupo-examen"]}
                >
                  <h2>{grupo}</h2>

                  <div className={styles["grid-guias"]}>
                    {guiasFiltradas
                      .filter((guia) => guia.examen === grupo)
                      .sort(generalesPrimero)
                      .map((guia) => {
                        const tieneDescuento =
                          typeof guia.precio_descuento ===
                            "number" &&
                          guia.precio_descuento >= 0 &&
                          guia.precio_descuento < guia.precio;

                        const precioFinal = tieneDescuento
                          ? guia.precio_descuento!
                          : guia.precio;

                        return (
                          <article
                            key={guia._id}
                            className={styles["guia-card"]}
                          >
                            <Link
                              href={`/guias/${guia.slug}`}
                              className={styles["guia-link"]}
                            >
                              <div
                                className={
                                  styles["portada-container"]
                                }
                              >
                                <img
                                  src={guia.imagen}
                                  alt={guia.titulo}
                                  className={styles["portada"]}
                                  loading="lazy"
                                />

                                {tieneDescuento && (
                                  <span
                                    className={
                                      styles["descuento"]
                                    }
                                  >
                                    -
                                    {Math.round(
                                      (1 -
                                        precioFinal /
                                          guia.precio) *
                                        100
                                    )}
                                    %
                                  </span>
                                )}
                              </div>

                              <div
                                className={styles["guia-info"]}
                              >
                                {/* <span
                                  className={styles["categoria"]}
                                >
                                  {guia.categoria}
                                </span> */}

                                <h3>{guia.titulo}</h3>

                                <p
                                  className={styles["metadata"]}
                                >
                                  {guia.paginas} páginas · PDF
                                </p>

                                <div
                                  className={
                                    styles["precio-container"]
                                  }
                                >
                                  {tieneDescuento && (
                                    <span
                                      className={
                                        styles["precio-anterior"]
                                      }
                                    >
                                      {formatoPrecio(
                                        guia.precio
                                      )}
                                    </span>
                                  )}

                                  <span
                                    className={
                                      styles["precio-actual"]
                                    }
                                  >
                                    {formatoPrecio(precioFinal)}
                                  </span>
                                </div>
                              </div>
                            </Link>
                          </article>
                        );
                      })}
                  </div>
                </section>
              ))}
            </div>
          </>
        )}
      </main>

      <Footer />
    </>
  );
}
