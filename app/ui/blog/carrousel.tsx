
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import styles from "./carrousel.module.css";

export type CarouselProduct = {
  _id: string;
  titulo: string;
  slug: string;
  imagen: string;
  categoria: string;
  precio: number;
  precio_descuento?: number | null;
  totalPreguntas?: number;
  tiempo?: number;
  paginas?: number;
  tipo?: string;
  tipoProducto: "simulador" | "paquete" | "guia";
};

interface SimulatorCarouselProps {
  simulators: CarouselProduct[];
}

const formatPrice = (price: number) =>
  price.toLocaleString("es-MX", {
    maximumFractionDigits: 2,
  });

const SimulatorCarousel = ({
  simulators,
}: SimulatorCarouselProps) => {
  const carouselRef = useRef<HTMLDivElement>(null);

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  useEffect(() => {
    const carousel = carouselRef.current;

    if (!carousel) return;

    const updateButtons = () => {
      const maxScroll =
        carousel.scrollWidth - carousel.clientWidth;

      setCanScrollLeft(carousel.scrollLeft > 5);
      setCanScrollRight(carousel.scrollLeft < maxScroll - 5);
    };

    updateButtons();

    carousel.addEventListener("scroll", updateButtons);

    const observer = new ResizeObserver(updateButtons);
    observer.observe(carousel);

    return () => {
      carousel.removeEventListener("scroll", updateButtons);
      observer.disconnect();
    };
  }, [simulators]);

  const scroll = (direction: "left" | "right") => {
    const carousel = carouselRef.current;

    if (!carousel) return;

    const card = carousel.querySelector<HTMLElement>(
      `.${styles.card}`
    );

    const amount = (card?.offsetWidth ?? 230) + 16;

    carousel.scrollBy({
      left: direction === "left" ? -amount : amount,
      behavior: "smooth",
    });
  };

  if (!simulators.length) return null;

  return (
    <div className={styles.wrapper}>
      <button
        type="button"
        className={`${styles.arrow} ${styles.arrowLeft}`}
        onClick={() => scroll("left")}
        disabled={!canScrollLeft}
        aria-label="Producto anterior"
      >
        ‹
      </button>

      <div ref={carouselRef} className={styles.carousel}>
        {simulators.map((product) => {
          const hasDiscount =
            typeof product.precio_descuento === "number" &&
            product.precio_descuento >= 0 &&
            product.precio_descuento < product.precio;

          const finalPrice = hasDiscount
            ? product.precio_descuento!
            : product.precio;

          const isFree = finalPrice === 0;

          const discount = hasDiscount
            ? Math.round(
                ((product.precio - finalPrice) /
                  product.precio) *
                  100
              )
            : 0;

          const route =
            product.tipoProducto === "paquete"
              ? "/paquetes"
              : product.tipoProducto === "guia"
              ? "/guias"
              : "/simuladores";

          const href = `${route}/${product.slug || product._id}`;

          const productLabel =
            product.tipoProducto === "paquete"
              ? "Paquete de simuladores"
              : product.tipoProducto === "guia"
              ? "Guía de estudio PDF"
              : product.tipo === "Diagnostico"
              ? "Diagnóstico"
              : "Simulador en línea";

          return (
            <article
              key={`${product.tipoProducto}-${product._id}`}
              className={styles.card}
            >
              <Link href={href} className={styles.imageWrapper}>
                <img
                  src={product.imagen}
                  alt={product.titulo}
                  className={styles.image}
                  loading="lazy"
                />

                {isFree ? (
                  <span className={styles.freeBadge}>
                    GRATIS
                  </span>
                ) : hasDiscount ? (
                  <span className={styles.discountBadge}>
                    -{discount}%
                  </span>
                ) : null}
              </Link>

              <div className={styles.content}>
                <span className={styles.productType}>
                  {productLabel}
                </span>

                <Link href={href} className={styles.title}>
                  {product.titulo}
                </Link>

                <div className={styles.metadata}>
                  {typeof product.totalPreguntas === "number" && (
                    <span>
                      {product.totalPreguntas} reactivos
                    </span>
                  )}

                  {typeof product.paginas === "number" && (
                    <span>{product.paginas} páginas</span>
                  )}

                  {product.tipoProducto === "simulador" &&
                    typeof product.tiempo === "number" && (
                      <span>{product.tiempo} min</span>
                    )}
                </div>

                <div className={styles.bottom}>
                  <div className={styles.priceContainer}>
                    {isFree ? (
                      <span className={styles.freePrice}>
                        Gratis
                      </span>
                    ) : (
                      <>
                        {hasDiscount && (
                          <span className={styles.oldPrice}>
                            ${formatPrice(product.precio)}
                          </span>
                        )}

                        <div className={styles.currentPrice}>
                          <strong>
                            ${formatPrice(finalPrice)}
                          </strong>

                          <span>MXN</span>
                        </div>
                      </>
                    )}
                  </div>

                  <Link href={href} className={styles.button}>
                    {isFree
                      ? "Comenzar gratis"
                      : "Ver detalles"}
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <button
        type="button"
        className={`${styles.arrow} ${styles.arrowRight}`}
        onClick={() => scroll("right")}
        disabled={!canScrollRight}
        aria-label="Siguiente producto"
      >
        ›
      </button>
    </div>
  );
};

export default SimulatorCarousel;