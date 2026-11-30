"use client";

import { ClipboardList, Layers, Monitor } from "lucide-react";
import { useState } from "react";
import { useUser, useClerk } from "@clerk/nextjs";
import styles from "./PaqueteDetalle.module.css";

import "../simuladores/SimuladorContenido.css";

export interface PaqueteDetalleData {
  _id?: string;
  titulo: string;
  slug: string;
  categoria: string;
  examen: string;
  imagen: string;
  totalPreguntas?: number;
  descripcion: string;
  precio: number;
  precio_descuento: number | null;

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

  simuladores: {
    _id: string;
    titulo: string;
    slug?: string;
    imagen: string;
    totalPreguntas: number;
    tiempo?: number;
    activo?: boolean;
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
  paquete: PaqueteDetalleData;
  preview?: boolean;
};

export default function PaqueteDetalle({
  paquete,
  preview = false,
}: Props) {


  const { isSignedIn, isLoaded } = useUser();
  const { openSignIn } = useClerk();

  const [comprando, setComprando] = useState(false);

  // PRECIO Y DESCUENTO

  const tieneDescuento =
    paquete.precio_descuento != null &&
    paquete.precio_descuento < paquete.precio;

  const precioFinal = tieneDescuento
    ? paquete.precio_descuento!
    : paquete.precio;

  const porcentajeDescuento = tieneDescuento
    ? Math.round(
        ((paquete.precio - precioFinal) / paquete.precio) * 100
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
      `Hola, me interesa obtener más información sobre el paquete ${paquete.titulo}.`
    );

    window.open(
      `https://wa.me/${telefono}?text=${mensaje}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const textoAccion = comprando ? "Procesando..." : !preview && !isLoaded ? "Cargando..." : "Adquirir paquete →";

  const comprarPaquete = async () => {
    if (preview || comprando || !isLoaded || !paquete._id) return;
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
          tipoProducto: "paquete",
          productoId: paquete._id,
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
    !paquete._id;

  return (
    <main className={styles.paqueteContainer}>

      {/* NAVEGACIÓN */}

      <div className={styles.breadcrumb}>
        <span>Inicio</span>
        <span>/</span>
        <span>Simuladores</span>
        <span>/</span>
        <span>{paquete.examen}</span>
      </div>

      {/* INFORMACIÓN PRINCIPAL */}

      <section className={styles.hero}>

        {/* PORTADA */}

        <div className={styles.coverContainer}>
          <img
            src={paquete.imagen}
            alt={paquete.titulo}
            className={styles.cover}
          />

          <div className={styles.onlineLabel}><Monitor size={18} /> 100% en línea</div>
        </div>

        {/* INFORMACIÓN DEL SIMULADOR */}

        <div className={styles.paqueteInfo}>

          <span className={styles.category}>
            {paquete.categoria}
          </span>

          <h1 className={styles.title}>
            {paquete.titulo}
          </h1>

          <div className={styles.metrics}>
            <div className={styles.metric}>
              <ClipboardList size={30} aria-hidden="true" />
              <div><strong>{paquete.totalPreguntas ?? 0}</strong><span>Reactivos</span></div>
            </div>
            <div className={styles.metric}>
              <Layers size={30} aria-hidden="true" />
              <div><strong>{paquete.simuladores.length}</strong><span>Simuladores</span></div>
            </div>
          </div>

          {/* PRECIO Y COMPRA */}

          <div className={styles.purchaseBox}>

            <div className={styles.priceContainer}>

              {tieneDescuento && (
                <span className={styles.oldPrice}>
                  ${formatoPrecio(paquete.precio)}
                </span>
              )}

              <span className={styles.currentPrice}>
                {`$${formatoPrecio(precioFinal)} MXN`}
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
                onClick={comprarPaquete}
                disabled={compraDeshabilitada}
              >
                {textoAccion}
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
              <span>✓ Acceso inmediato</span>
              <span>✓ Pago seguro</span>
              <span>✓ Múltiples intentos</span>
            </div>

          </div>

          <h2 className={styles.aboutTitle}>Acerca del paquete</h2>

          <div
            className={styles.shortDescription}
            dangerouslySetInnerHTML={{
              __html: paquete.descripcion,
            }}
          />

          {/* CUADROS INFORMATIVOS */}

          {paquete.cuadros_informativos.visible &&
            paquete.cuadros_informativos.items.length > 0 && (

              <div className={styles.infoCards}>

                {paquete.cuadros_informativos.items.map(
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

          {/* QUÉ INCLUYE */}

          {paquete.incluye.visible &&
            paquete.incluye.items.length > 0 && (

              <div className={styles.includes}>

                <h2>¿Qué incluye el paquete?</h2>

                <ul className={styles.includesGrid}>

                  {paquete.incluye.items.map((item, index) => (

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

      {paquete.secciones_html.visible &&
        paquete.secciones_html.items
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
      {paquete.simuladores.length > 0 && (
        <section className={styles.fullSection}>
          <h2>Simuladores incluidos en el paquete</h2>
          <div className={styles.simuladoresGrid}>
            {paquete.simuladores.map((simulador) => (
              <div key={simulador._id} className={styles.simuladorCard}>
                <img src={simulador.imagen} alt={simulador.titulo} />
                <div className={styles.simuladorCardInfo}>
                  <h3>{simulador.titulo}</h3>
                  <p>{simulador.totalPreguntas} reactivos{simulador.tiempo ? ` · ${simulador.tiempo} min` : ""}</p>
                  <span className={styles.includedLabel}>✓ Incluido en el paquete</span>
                  {!preview && simulador.activo !== false && simulador.slug && (
                    <a href={`/simuladores/${simulador.slug}`}>Ver simulador →</a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* PREGUNTAS FRECUENTES */}

      {paquete.preguntas_frecuentes.visible &&
        paquete.preguntas_frecuentes.items.length > 0 && (

          <section className={styles.fullSection}>

            <h2>Preguntas frecuentes</h2>

            <div className={styles.faqContainer}>

              {paquete.preguntas_frecuentes.items.map(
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
          Practica con los simuladores de este paquete y comienza a prepararte
          para tu próximo examen.
        </p>

        <span className={styles.finalPrice}>
          {`$${formatoPrecio(precioFinal)} MXN`}
        </span>

        <button
          type="button"
          className={styles.buyButton}
          onClick={comprarPaquete}
          disabled={compraDeshabilitada}
        >
          {textoAccion}
        </button>

      </section>

    </main>
  );
}