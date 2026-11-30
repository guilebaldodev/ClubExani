"use client";

import { ClipboardList, Clock3, Monitor } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser, useClerk } from "@clerk/nextjs";
import { useUserStore } from "@/stores/userStore";
import styles from "./SimuladorDetalle.module.css";

import "./SimuladorContenido.css";

export interface SimuladorDetalleData {
  _id?: string;
  titulo: string;
  slug: string;
  categoria: string;
  examen: string;
  imagen: string;
  totalPreguntas?: number;
  tiempo: number;
  uso_justo: number;
  tipo: string;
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

  mostrar_guias: boolean;
  guias: {
    _id: string;
    titulo: string;
    slug: string;
    imagen: string;
    paginas: number;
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
  simulador: SimuladorDetalleData;
  preview?: boolean;
};

export default function SimuladorDetalle({
  simulador,
  preview = false,
}: Props) {

  const router = useRouter();

  const { isSignedIn, isLoaded } = useUser();
  const { openSignIn } = useClerk();

  const [comprando, setComprando] = useState(false);

  // PRECIO Y DESCUENTO

  const tieneDescuento =
    simulador.precio_descuento !== null &&
    simulador.precio_descuento < simulador.precio;

  const precioFinal = tieneDescuento
    ? simulador.precio_descuento!
    : simulador.precio;

  const porcentajeDescuento = tieneDescuento
    ? Math.round(
        ((simulador.precio - precioFinal) / simulador.precio) * 100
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
      `Hola, me interesa obtener más información sobre el simulador ${simulador.titulo}.`
    );

    window.open(
      `https://wa.me/${telefono}?text=${mensaje}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const horas = Math.floor(simulador.tiempo / 60);
  const minutos = simulador.tiempo % 60;
  const duracion = horas ? `${horas} h${minutos ? ` ${minutos} min` : ""}` : `${minutos} min`;

  const esDiagnostico = simulador.tipo === "Diagnostico";
  const simuladoresCanjeados = useUserStore((state) => state.simuladoresCanjeados);
  const adquirido = !preview && isSignedIn && simulador._id
    ? (simuladoresCanjeados ?? []).find(
        (item) => item.simuladorId?._id === simulador._id
      )
    : undefined;
  const tieneIntentos = !!adquirido && adquirido.uso_justo > 0;
  const textoAccion = comprando
    ? "Procesando..."
    : !preview && !isLoaded
      ? "Cargando..."
      : esDiagnostico
        ? "Comenzar diagnóstico →"
        : tieneIntentos
          ? "Comenzar simulación →"
          : adquirido
            ? "Comprar más intentos →"
            : "Adquirir simulador →";

  // COMPRAR SIMULADOR CON STRIPE

  const comprarSimulador = async () => {
    if (
      preview ||
      comprando ||
      !isLoaded ||
      !simulador._id
    ) {
      return;
    }

    if (esDiagnostico) {
      router.push(`/plataforma/simular/${simulador._id}`);
      return;
    }

    if (!isSignedIn) {
      openSignIn();
      return;
    }

    if (tieneIntentos) {
      router.push(`/plataforma/simular/${simulador._id}`);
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
          tipoProducto: "simulador",
          productoId: simulador._id,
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
    !simulador._id;

  return (
    <main className={styles.simuladorContainer}>

      {/* NAVEGACIÓN */}

      <div className={styles.breadcrumb}>
        <span>Inicio</span>
        <span>/</span>
        <span>Simuladores</span>
        <span>/</span>
        <span>{simulador.examen}</span>
      </div>

      {/* INFORMACIÓN PRINCIPAL */}

      <section className={styles.hero}>

        {/* PORTADA */}

        <div className={styles.coverContainer}>
          <img
            src={simulador.imagen}
            alt={simulador.titulo}
            className={styles.cover}
          />

          <div className={styles.onlineLabel}><Monitor size={18} /> 100% en línea</div>
        </div>

        {/* INFORMACIÓN DEL SIMULADOR */}

        <div className={styles.simuladorInfo}>

          <span className={styles.category}>
            {simulador.categoria}
          </span>

          <h1 className={styles.title}>
            {simulador.titulo}
          </h1>

          <div className={styles.metrics}>
            <div className={styles.metric}>
              <ClipboardList size={30} aria-hidden="true" />
              <div><strong>{simulador.totalPreguntas ?? 0}</strong><span>Reactivos</span></div>
            </div>
            <div className={styles.metric}>
              <Clock3 size={30} aria-hidden="true" />
              <div><strong>{duracion}</strong><span>Duración</span></div>
            </div>
          </div>

          {/* PRECIO Y COMPRA */}

          <div className={styles.purchaseBox}>

            <div className={styles.priceContainer}>

              {!esDiagnostico && !tieneIntentos && tieneDescuento && (
                <span className={styles.oldPrice}>
                  ${formatoPrecio(simulador.precio)}
                </span>
              )}

              <span className={tieneIntentos && !esDiagnostico ? styles.availableAttempts : styles.currentPrice}>
                {esDiagnostico ? "Gratis" : tieneIntentos ? `${adquirido!.uso_justo} intentos disponibles` : `$${formatoPrecio(precioFinal)} MXN`}
              </span>

              {!esDiagnostico && !tieneIntentos && tieneDescuento && (
                <span className={styles.discount}>
                  -{porcentajeDescuento}%
                </span>
              )}

            </div>

            <div className={styles.purchaseButtons}>

              <button
                type="button"
                className={styles.buyButton}
                onClick={comprarSimulador}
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
              {!esDiagnostico && !tieneIntentos && <span>✓ Pago seguro</span>}
              {!tieneIntentos && <span>✓ {esDiagnostico ? "Sin registro" : `${simulador.uso_justo} intentos incluidos`}</span>}
            </div>

          </div>

          <h2 className={styles.aboutTitle}>Acerca del simulador</h2>

          <div
            className={styles.shortDescription}
            dangerouslySetInnerHTML={{
              __html: simulador.descripcion,
            }}
          />

          {/* CUADROS INFORMATIVOS */}

          {simulador.cuadros_informativos.visible &&
            simulador.cuadros_informativos.items.length > 0 && (

              <div className={styles.infoCards}>

                {simulador.cuadros_informativos.items.map(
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

          {simulador.incluye.visible &&
            simulador.incluye.items.length > 0 && (

              <div className={styles.includes}>

                <h2>¿Qué incluye el simulador?</h2>

                <ul className={styles.includesGrid}>

                  {simulador.incluye.items.map((item, index) => (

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

      {simulador.secciones_html.visible &&
        simulador.secciones_html.items
          .filter((item) => item.visible)
          .map((item, index) => (

            <section
              key={index}
              className={styles.fullSection}
            >

  
  <div
  className={styles.htmlContent}
  dangerouslySetInnerHTML={{
    __html: item.html,
  }}
/>

            </section>

          ))}

      {/* GUÍAS ASOCIADAS */}
      {simulador.mostrar_guias && simulador.guias.length > 0 && (
        <section className={styles.fullSection}>
          <h2>¡Obtén este simulador gratis!</h2>
          <p className={styles.sectionDescription}>
            Este simulador está incluido en la compra de cualquiera de las siguientes guías de estudio.
          </p>
          <div className={styles.guiasGrid}>
            {simulador.guias.map((guia) => (
              <div key={guia._id} className={styles.guiaCard}>
                <img src={guia.imagen} alt={guia.titulo} />
                <div className={styles.guiaCardInfo}>
                  <h3>{guia.titulo}</h3>
                  <p>{guia.paginas} páginas</p>
                  <span className={styles.includedLabel}>✓ Incluye este simulador</span>
                  {!preview && <p><a href={`/guias/${guia.slug}`}>Ver guía →</a></p>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* PREGUNTAS FRECUENTES */}

      {simulador.preguntas_frecuentes.visible &&
        simulador.preguntas_frecuentes.items.length > 0 && (

          <section className={styles.fullSection}>

            <h2>Preguntas frecuentes</h2>

            <div className={styles.faqContainer}>

              {simulador.preguntas_frecuentes.items.map(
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
          Practica con este simulador y comienza a prepararte
          para tu próximo examen.
        </p>

        <span className={tieneIntentos && !esDiagnostico ? styles.availableAttempts : styles.finalPrice}>
          {esDiagnostico ? "Gratis" : tieneIntentos ? `${adquirido!.uso_justo} intentos disponibles` : `$${formatoPrecio(precioFinal)} MXN`}
        </span>

        <button
          type="button"
          className={styles.buyButton}
          onClick={comprarSimulador}
          disabled={compraDeshabilitada}
        >
          {textoAccion}
        </button>

      </section>

    </main>
  );
}