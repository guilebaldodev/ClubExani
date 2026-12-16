"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser, useClerk } from "@clerk/nextjs";
import styles from "./GuiaDetalle.module.css";
import "./GuiaContenido.css";

export interface GuiaDetalleData {
  _id?: string;
  titulo: string;
  slug: string;
  categoria: string;
  examen: string;
  imagen: string;
  paginas: number;
  descripcion_corta: string;

  precio: number;
  precio_descuento: number | null;

  diagnostico: {
    visible: boolean;
    simulador: {
      _id: string;
      titulo: string;
      totalPreguntas: number;
    } | null;
  };

  cuadros_informativos: {
    visible: boolean;
    items: {
      color: string;
      titulo: string;
      texto: string;
    }[];
  };

  incluye: {
    visible: boolean;
    items: string[];
  };

  secciones_html: {
    visible: boolean;
    items: {
      html: string;
      visible: boolean;
    }[];
  };

  mostrar_simuladores: boolean;

  simuladores: {
    _id: string;
    slug?: string;
    activo?: boolean;
    titulo: string;
    imagen: string;
    totalPreguntas: number;
  }[];

  preguntas_frecuentes: {
    visible: boolean;
    items: {
      pregunta: string;
      respuesta: string;
    }[];
  };
}

type Props = {
  guia: GuiaDetalleData;
  preview?: boolean;
};

export default function GuiaDetalle({
  guia,
  preview = false,
}: Props) {

  const router = useRouter();

  const { isSignedIn, isLoaded } = useUser();
  const { openSignIn } = useClerk();

  const [comprando, setComprando] = useState(false);

  // PRECIO Y DESCUENTO

  const tieneDescuento =
    guia.precio_descuento !== null &&
    guia.precio_descuento < guia.precio;

  const precioFinal = tieneDescuento
    ? guia.precio_descuento!
    : guia.precio;

  const porcentajeDescuento = tieneDescuento
    ? Math.round(
        ((guia.precio - precioFinal) / guia.precio) * 100
      )
    : 0;

  const formatoPrecio = (precio: number) =>
    precio.toLocaleString("es-MX", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  // WHATSAPP

  const consultarWhatsApp = () => {
    if (preview) return;

    const telefono = "527444245902";

    const mensaje = encodeURIComponent(
      `Hola, me interesa obtener más información sobre la ${guia.titulo}.`
    );

    window.open(
      `https://wa.me/${telefono}?text=${mensaje}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  // DIAGNÓSTICO GRATUITO

  const comenzarDiagnostico = () => {
    if (preview || !guia.diagnostico.simulador) return;

    router.push(
      `/plataforma/simular/${guia.diagnostico.simulador._id}`
    );
  };

  // COMPRAR GUÍA CON STRIPE

  const comprarGuia = async () => {
    if (
      preview ||
      comprando ||
      !isLoaded ||
      !guia._id
    ) {
      return;
    }

    if (!isSignedIn) {
      openSignIn();
      return;
    }

    try {
      setComprando(true);

      const res = await fetch("/api/checkout", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          tipoProducto: "guia",
          productoId: guia._id,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.url) {
        throw new Error(
          data.error || "No se pudo iniciar la compra"
        );
      }

      window.location.assign(data.url);

    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Error al iniciar la compra"
      );

      setComprando(false);
    }
  };

  const compraDeshabilitada =
    preview ||
    comprando ||
    !isLoaded ||
    !guia._id;

  return (
    <main className={styles.guiaContainer}>

      {/* NAVEGACIÓN */}

      <div className={styles.breadcrumb}>
        <span>Inicio</span>
        <span>/</span>
        <span>Guías</span>
        <span>/</span>
        <span>{guia.examen}</span>
      </div>

      {/* INFORMACIÓN PRINCIPAL */}

      <section className={styles.hero}>

        {/* PORTADA */}

        <div className={styles.coverContainer}>
          <img
            src={guia.imagen}
            alt={guia.titulo}
            className={styles.cover}
          />

          <p className={styles.coverCaption}>
            {guia.paginas} páginas · Formato PDF
          </p>
        </div>

        {/* INFORMACIÓN DE LA GUÍA */}

        <div className={styles.guiaInfo}>

          <span className={styles.category}>
            {guia.categoria}
          </span>

          <h1 className={styles.title}>
            {guia.titulo}
          </h1>

          {/* PRECIO Y COMPRA */}

          <div className={styles.purchaseBox}>

            <div className={styles.priceContainer}>

              {tieneDescuento && (
                <span className={styles.oldPrice}>
                  ${formatoPrecio(guia.precio)}
                </span>
              )}

              <span className={styles.currentPrice}>
                ${formatoPrecio(precioFinal)}{" "}
                <small>MXN</small>
              </span>

              {tieneDescuento && (
                <span className={styles.discount}>
                  -{porcentajeDescuento}%
                </span>
              )}

            </div>

            <div className={styles.purchaseButtons}>

              <button
                type="button"
                className={styles.buyButton}
                onClick={comprarGuia}
                disabled={compraDeshabilitada}
              >
                {comprando
                  ? "Procesando..."
                  : "Comprar ahora →"}
              </button>

              <button
                type="button"
                className={styles.whatsappButton}
                onClick={consultarWhatsApp}
                disabled={preview}
              >
                Consultar por WhatsApp
              </button>

            </div>

            <div className={styles.purchaseBenefits}>
              <span>✓ Pago seguro</span>
              <span>✓ Acceso inmediato</span>
              <span>✓ Material digital</span>
            </div>

          </div>

          {/* DESCRIPCIÓN CORTA */}

          <div
            className={styles.shortDescription}
            dangerouslySetInnerHTML={{
              __html: guia.descripcion_corta,
            }}
          />

          {/* CUADROS INFORMATIVOS */}

          {guia.cuadros_informativos.visible &&
            guia.cuadros_informativos.items.length > 0 && (

              <div className={styles.infoCards}>

                {guia.cuadros_informativos.items.map(
                  (item, index) => (

                    <div
                      key={index}
                      className={styles.infoCard}
                      style={{
                        borderColor: item.color,
                        backgroundColor: `${item.color}12`,
                      }}
                    >
                      <h3>{item.titulo}</h3>

                      <div
                        dangerouslySetInnerHTML={{
                          __html: item.texto,
                        }}
                      />
                    </div>

                  )
                )}

              </div>

            )}

          {/* DIAGNÓSTICO GRATUITO */}

          {guia.diagnostico.visible &&
            guia.diagnostico.simulador && (

              <div className={styles.diagnostic}>

                <div>
                  <h3>Realiza un diagnóstico gratuito</h3>

                  <p>
                    Evalúa tus conocimientos con un simulador de{" "}
                    {guia.diagnostico.simulador.totalPreguntas}{" "}
                    reactivos.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={comenzarDiagnostico}
                  disabled={preview}
                >
                  Comenzar →
                </button>

              </div>

            )}

          {/* QUÉ INCLUYE */}

          {guia.incluye.visible &&
            guia.incluye.items.length > 0 && (

              <div className={styles.includes}>

                <h2>¿Qué incluye la guía?</h2>

                <ul className={styles.includesGrid}>

                  {guia.incluye.items.map((item, index) => (

                    <li key={index}>

                      <span className={styles.check}>
                        ✓
                      </span>

                      <span>{item}</span>

                    </li>

                  ))}

                </ul>

              </div>

            )}

        </div>

      </section>

      {/* SECCIONES HTML DINÁMICAS */}

      {guia.secciones_html.visible &&
        guia.secciones_html.items
          .filter((item) => item.visible)
          .map((item, index) => (

            <section
              key={index}
              className={styles.fullSection}
            >

  
  <div
  className={`${styles.htmlContent} guia-contenido`}
  dangerouslySetInnerHTML={{
    __html: item.html,
  }}
/>

            </section>

          ))}

      {/* SIMULADORES INCLUIDOS */}

      {guia.mostrar_simuladores &&
        guia.simuladores.length > 0 && (

          <section className={styles.fullSection}>

            <h2>Simuladores incluidos</h2>

            <p className={styles.sectionDescription}>
              Complementa tu preparación con los simuladores
              en línea incluidos en la compra de esta guía.
            </p>

            <div className={styles.simulatorsGrid}>

              {guia.simuladores.map((simulador) => (

                <div
                  key={simulador._id}
                  className={styles.simulatorCard}
                >

                  <img
                    src={simulador.imagen}
                    alt={simulador.titulo}
                  />

                  <div className={styles.simulatorInfo}>

                    <h3>{!preview && simulador.slug && simulador.activo === true
                      ? <a href={`/simuladores/${simulador.slug}`} style={{ color: "inherit", textDecoration: "inherit" }}>{simulador.titulo}</a>
                      : simulador.titulo}</h3>

                    <p>
                      {simulador.totalPreguntas} reactivos
                    </p>

                    <span className={styles.includedLabel}>
                      ✓ Incluido con tu guía
                    </span>

                  </div>

                </div>

              ))}

            </div>

          </section>

        )}

      {/* PREGUNTAS FRECUENTES */}

      {guia.preguntas_frecuentes.visible &&
        guia.preguntas_frecuentes.items.length > 0 && (

          <section className={styles.fullSection}>

            <h2>Preguntas frecuentes</h2>

            <div className={styles.faqContainer}>

              {guia.preguntas_frecuentes.items.map(
                (item, index) => (

                  <details
                    key={index}
                    className={styles.faqItem}
                  >

                    <summary>
                      {item.pregunta}
                    </summary>

                    <p>
                      {item.respuesta}
                    </p>

                  </details>

                )
              )}

            </div>

          </section>

        )}

      {/* COMPRA FINAL */}

      <section className={styles.finalPurchase}>

        <h2>Comienza tu preparación hoy</h2>

        <p>
          Obtén tu guía de estudio y comienza a prepararte
          para tu próximo examen.
        </p>

        <span className={styles.finalPrice}>
          ${formatoPrecio(precioFinal)} MXN
        </span>

        <button
          type="button"
          className={styles.buyButton}
          onClick={comprarGuia}
          disabled={compraDeshabilitada}
        >
          {comprando
            ? "Procesando..."
            : "Comprar ahora →"}
        </button>

      </section>

    </main>
  );
}