"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import JsonLd from "../ui/JsonLd";
import { listaProductos } from "../utils/datosEstructurados";
import Footer from "../ui/landingPage/Footer";
import Header from "../ui/landingPage/LandingHeader";
import styles from "./simuladores.module.css";

import {
  ORDEN_EXAMENES,
  ORDEN_CATALOGO,
} from "@/consts/catalogoOrden";

type ProductoBase = {
  _id: string;
  titulo: string;
  slug: string;
  examen: string;
  categoria: string;
  imagen: string;
  totalPreguntas?: number;
  precio: number;
  precio_descuento?: number | null;
};

type SimuladorPublico = ProductoBase & {
  tipo: string;
};

type PaquetePublico = ProductoBase & {
  simuladores: {
    _id: string;
    titulo: string;
    slug: string;
    imagen: string;
    totalPreguntas: number;
  }[];
};

type ProductoCatalogo =
  | (SimuladorPublico & {
      tipoProducto: "simulador";
    })
  | (PaquetePublico & {
      tipoProducto: "paquete";
    });

const formatoPrecio = (precio: number) =>
  precio === 0
    ? "Gratis"
    : new Intl.NumberFormat("es-MX", {
        style: "currency",
        currency: "MXN",
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }).format(precio) + " MXN";

const normalizar = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

// Orden manual de los exámenes
const prioridadExamen = (examen: string) => {
  const indice = ORDEN_EXAMENES.indexOf(examen);

  return indice === -1
    ? Number.MAX_SAFE_INTEGER
    : indice;
};

const ordenarExamenes = (a: string, b: string) =>
  prioridadExamen(a) - prioridadExamen(b) ||
  a.localeCompare(b, "es");

// Orden manual de los productos
const prioridadProducto = (
  producto: ProductoCatalogo
) => {
  if (producto.tipoProducto === "simulador" && producto.tipo === "Diagnostico") return -1;
  const orden = ORDEN_CATALOGO[producto.examen] ?? [];
  const indice = orden.indexOf(producto.slug);

  return indice === -1
    ? Number.MAX_SAFE_INTEGER
    : indice;
};

const ordenarProductos = (
  a: ProductoCatalogo,
  b: ProductoCatalogo
) =>
  prioridadProducto(a) - prioridadProducto(b) ||
  a.titulo.localeCompare(b.titulo, "es");

export default function SimuladoresClient({ productos, filtroInicial }: {
  productos: ProductoCatalogo[]; filtroInicial: string;
}) {
  const [examen, setExamen] = useState(filtroInicial);
  const [busqueda, setBusqueda] = useState("");
  useEffect(() => { setExamen(filtroInicial); }, [filtroInicial]);

  // Obtener los exámenes disponibles
  const examenes = [
    "Todos",
    ...Array.from(
      new Set(productos.map((producto) => producto.examen))
    ).sort(ordenarExamenes),
  ];

  // Filtrar y ordenar los productos de cada examen
  const gruposFiltrados = examenes
    .filter(
      (item) =>
        item !== "Todos" &&
        (examen === "Todos" || item === examen)
    )
    .map((item) => ({
      examen: item,
      productos: productos
        .filter(
          (producto) =>
            producto.examen === item &&
            normalizar(
              `${producto.titulo} ${producto.examen} ${
                producto.categoria ?? ""
              } ${
                producto.tipoProducto === "paquete"
                  ? "paquete"
                  : producto.tipo
              }`
            ).includes(normalizar(busqueda))
        )
        .sort(ordenarProductos),
    }))
    .filter((grupo) => grupo.productos.length > 0);

  return (
    <>
      <JsonLd data={listaProductos(gruposFiltrados.flatMap(g => g.productos.map(p => ({ titulo: p.titulo, path: `/${p.tipoProducto === "paquete" ? "paquetes" : "simuladores"}/${p.slug || p._id}` }))))} />
      <Header />

      <main className={styles["catalogo-page"]}>
        <div className={styles["catalogo-container"]}>
          <h1 className={styles["catalogo-title"]}>
            Simuladores de examen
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
                placeholder="Buscar simulador..."
                aria-label="Buscar simulador"
                value={busqueda}
                onChange={(e) =>
                  setBusqueda(e.target.value)
                }
                className={styles["buscador"]}
              />
            </div>
          </div>

          {gruposFiltrados.length === 0 ? (
            <div className={styles["estado"]}>
              <h3>No se encontraron simuladores</h3>

              <p>
                {productos.length
                  ? "Intenta cambiar tu búsqueda."
                  : "Por ahora no hay simuladores disponibles."}
              </p>

              {productos.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setExamen("Todos");
                    setBusqueda("");
                  }}
                >
                  Limpiar filtros
                </button>
              )}
            </div>
          ) : (
            <div className={styles["catalogo"]}>
              {gruposFiltrados.map((grupo) => (
                <section
                  key={grupo.examen}
                  className={styles["grupo-examen"]}
                >
                  <h2>{grupo.examen}</h2>

                  <div
                    className={styles["grid-simuladores"]}
                  >
                    {grupo.productos.map((producto) => {
                      const esPaquete =
                        producto.tipoProducto === "paquete";

                      const esDiagnostico =
                        producto.tipoProducto ===
                          "simulador" &&
                        producto.tipo === "Diagnostico";

                      const tieneDescuento =
                        !esDiagnostico &&
                        typeof producto.precio_descuento ===
                          "number" &&
                        producto.precio_descuento >= 0 &&
                        producto.precio_descuento <
                          producto.precio;

                      const precioFinal = esDiagnostico
                        ? 0
                        : tieneDescuento
                        ? producto.precio_descuento!
                        : producto.precio;

                      const ruta = esPaquete
                        ? `/paquetes/${
                            producto.slug || producto._id
                          }`
                        : `/simuladores/${
                            producto.slug || producto._id
                          }`;

                      const etiqueta = esPaquete
                        ? "Paquete de simuladores"
                        : esDiagnostico
                        ? "Diagnóstico"
                        : "Simulador en línea";

                      return (
                        <article
                          key={`${producto.tipoProducto}-${producto._id}`}
                          className={
                            styles["simulador-card"]
                          }
                        >
                          <Link
                            href={ruta}
                            className={
                              styles["simulador-link"]
                            }
                          >
                        
                        <div className={styles["portada-container"]}>
  <img
    src={producto.imagen}
    alt={producto.titulo}
    className={styles["portada"]}
    loading="lazy"
  />

  {tieneDescuento && (
    <span className={styles["descuento"]}>
      -{Math.round((1 - precioFinal / producto.precio) * 100)}%
    </span>
  )}
</div>

                            <div
                              className={
                                styles["simulador-info"]
                              }
                            >
                              <h3>{producto.titulo}</h3>

                              <p
                                className={
                                  styles["metadata"]
                                }
                              >
                                {producto.totalPreguntas ??
                                  0}{" "}
                                preguntas · {etiqueta}
                              </p>

                              <div
                                className={
                                  styles["precio-container"]
                                }
                              >
                                {tieneDescuento && (
                                  <span
                                    style={{
                                      textDecoration:
                                        "line-through",
                                      color: "#777",
                                      fontSize: 13,
                                    }}
                                  >
                                    {formatoPrecio(
                                      producto.precio
                                    )}
                                  </span>
                                )}

                                <span
                                  className={
                                    styles[
                                      precioFinal === 0
                                        ? "precio-gratis"
                                        : "precio-actual"
                                    ]
                                  }
                                >
                                  {formatoPrecio(
                                    precioFinal
                                  )}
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
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}