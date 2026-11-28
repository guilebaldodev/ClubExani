import styles from "./AvisosMonedas.module.css";

export default function AnuncioMonedas() {
  return (
    <section
      id="aviso-monedas"
      className={styles.anuncio}
      aria-labelledby="titulo-aviso-monedas"
    >
      <div className={styles.encabezado}>
        <div className={styles.iconoPrincipal}>
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m3 11 18-5v12L3 14v-3Z" />
            <path d="M7 15l2 6h4l-2-5" />
            <path d="M3 11H2v3h1" />
          </svg>
        </div>

        <div>
          <span className={styles.etiqueta}>
            Próxima actualización
          </span>

          <h2 id="titulo-aviso-monedas">
            ¡Simulandum se renueva!
          </h2>
        </div>
      </div>

      <p>
        Estamos preparando una nueva versión de nuestra
        plataforma para mejorar tu experiencia de estudio
        y simplificar la adquisición de nuestros productos.
      </p>

      <p>
        A partir del{" "}
        <strong>4 de diciembre de 2026</strong>, el sistema
        de monedas dejará de estar disponible. Con la nueva
        actualización podrás adquirir simuladores, paquetes
        y guías de estudio directamente, sin necesidad de
        comprar monedas previamente.
      </p>

      <h3>¿Qué pasará con mi cuenta?</h3>

      <ul className={styles.listaBeneficios}>
        <li>
          Conservarás los simuladores que hayas adquirido.
        </li>
        <li>
          Mantendrás tus intentos disponibles.
        </li>
        <li>
          Podrás seguir utilizando tu cuenta con normalidad.
        </li>
        <li>
          Podrás adquirir productos directamente con el
          nuevo sistema de pago.
        </li>
      </ul>

      <div className={styles.recordatorio}>
        <h3>
          Utiliza tus monedas antes del 4 de diciembre
        </h3>

        <p>
          Si tienes monedas disponibles en tu cuenta,
          te invitamos a utilizarlas para adquirir
          simuladores antes de la actualización.
          Si tienes dudas sobre tu saldo, contacta con
          nuestro equipo de atención.
        </p>
      </div>

      <p className={styles.despedida}>
        Gracias por formar parte de Simulandum.
        Seguimos trabajando para ofrecerte mejores
        herramientas de preparación.
      </p>
    </section>
  );
}