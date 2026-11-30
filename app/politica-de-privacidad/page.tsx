import Footer from "../ui/landingPage/Footer";
import Header from "../ui/landingPage/LandingHeader";
import Link from "next/link";
import styles from "./politics.module.css";

const PrivacyPolicyPage = () => {
  return (
    <>
      <Header />

      <main className={styles["legal-page"]}>
        <div className={styles["terms-page-container"]}>

          <header className={styles["legal-header"]}>
            <h1>Política de privacidad</h1>

            <p className={styles["last-update"]}>
              Última actualización: 4 de diciembre de 2026
            </p>
          </header>

          <div>
            <h3>Información general</h3>

            <p>
              En Simulandum respetamos tu privacidad y nos
              comprometemos a proteger tus datos personales.
            </p>

            <p>
              La presente Política de privacidad describe
              qué información recopilamos, cómo la utilizamos,
              con quién podemos compartirla y cuáles son tus
              derechos respecto al tratamiento de tus datos
              personales.
            </p>
          </div>

          <div>
            <h3>1. Información que recopilamos</h3>

            <p>
              Al registrarte, realizar una compra o utilizar
              nuestros servicios, podemos recopilar la
              siguiente información:
            </p>

            <ul>
              <li>
                Nombre, correo electrónico e identificadores
                asociados a tu cuenta de usuario.
              </li>

              <li>
                Historial de simulaciones, respuestas,
                calificaciones, resultados y tiempos de
                práctica.
              </li>

              <li>
                Información sobre los simuladores, paquetes
                y guías de estudio adquiridos.
              </li>

              <li>
                Intentos disponibles, fechas de adquisición
                y periodos de acceso a los productos
                digitales.
              </li>

              <li>
                Información relacionada con las transacciones,
                como el importe, la fecha, el producto
                adquirido y el estado del pago.
              </li>

              <li>
                Información técnica relacionada con el uso
                de la plataforma, como el navegador,
                dispositivo y páginas visitadas.
              </li>

              <li>
                Información proporcionada voluntariamente
                al contactar con nuestro equipo de soporte.
              </li>
            </ul>

            <p>
              Los datos completos de las tarjetas bancarias
              son gestionados por nuestro proveedor de pagos,
              Stripe, y no se almacenan directamente en
              Simulandum.
            </p>
          </div>

          <div>
            <h3>2. Finalidades del tratamiento de datos</h3>

            <p>
              Utilizamos tus datos personales para las
              siguientes finalidades relacionadas con
              nuestros servicios:
            </p>

            <ul>
              <li>
                Crear, administrar y autenticar tu cuenta
                de usuario.
              </li>

              <li>
                Gestionar las compras y confirmar los pagos
                realizados.
              </li>

              <li>
                Proporcionar acceso a los simuladores,
                paquetes y guías de estudio adquiridos.
              </li>

              <li>
                Administrar los intentos disponibles y
                los periodos de acceso a productos digitales.
              </li>

              <li>
                Registrar y mostrar tus resultados,
                historial de simulaciones y progreso
                académico.
              </li>

              <li>
                Atender solicitudes de soporte, aclaraciones
                y devoluciones.
              </li>

              <li>
                Prevenir actividades fraudulentas y proteger
                la seguridad de la plataforma.
              </li>

              <li>
                Cumplir con las obligaciones legales y
                fiscales aplicables.
              </li>
            </ul>

            <p>
              También podemos utilizar información de uso
              para analizar el funcionamiento de la
              plataforma y mejorar nuestros contenidos,
              servicios y funcionalidades.
            </p>
          </div>

          <div>
            <h3>3. Servicios de terceros</h3>

            <p>
              Simulandum no vende ni alquila tus datos
              personales. Para proporcionar nuestros
              servicios, utilizamos proveedores tecnológicos
              externos que pueden procesar determinada
              información.
            </p>

            <ul>
              <li>
                <strong>Clerk:</strong> autenticación,
                registro y administración de cuentas
                de usuario.
              </li>

              <li>
                <strong>Stripe:</strong> procesamiento de
                pagos, gestión de transacciones y
                prevención de fraude.
              </li>

              <li>
                <strong>MongoDB Atlas:</strong> almacenamiento
                y gestión de la información necesaria para
                el funcionamiento de la plataforma.
              </li>

              <li>
                <strong>Vercel:</strong> alojamiento,
                infraestructura y funcionamiento del
                sitio web.
              </li>

              <li>
                <strong>Google Analytics:</strong> análisis
                del uso del sitio web y mejora de la
                experiencia de navegación.
              </li>
            </ul>

            <p>
              Estos proveedores pueden procesar información
              en servidores ubicados fuera de México,
              conforme a sus respectivas políticas de
              privacidad y las disposiciones legales
              aplicables.
            </p>

            <p>
              Puedes consultar sus políticas de privacidad
              en sus sitios oficiales:
            </p>

            <ul>
              <li>
                <a
                  href="https://clerk.com/legal/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Política de privacidad de Clerk
                </a>
              </li>

              <li>
                <a
                  href="https://stripe.com/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Política de privacidad de Stripe
                </a>
              </li>

              <li>
                <a
                  href="https://www.mongodb.com/legal/privacy-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Política de privacidad de MongoDB
                </a>
              </li>

              <li>
                <a
                  href="https://vercel.com/legal/privacy-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Política de privacidad de Vercel
                </a>
              </li>

              <li>
                <a
                  href="https://policies.google.com/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Política de privacidad de Google
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3>4. Cookies y tecnologías similares</h3>

            <p>
              Simulandum puede utilizar cookies,
              almacenamiento local y otras tecnologías
              similares para garantizar el funcionamiento
              de la plataforma y analizar su utilización.
            </p>

            <p>
              Estas tecnologías pueden utilizarse para:
            </p>

            <ul>
              <li>
                Mantener activa tu sesión de usuario.
              </li>

              <li>
                Recordar determinadas preferencias.
              </li>

              <li>
                Facilitar el funcionamiento de los
                simuladores.
              </li>

              <li>
                Analizar el tráfico y el rendimiento
                del sitio web.
              </li>

              <li>
                Detectar problemas técnicos y mejorar
                la experiencia de navegación.
              </li>
            </ul>

            <p>
              Puedes administrar o desactivar las cookies
              desde la configuración de tu navegador.
              Sin embargo, algunas funcionalidades podrían
              dejar de estar disponibles si desactivas
              las tecnologías necesarias para su
              funcionamiento.
            </p>
          </div>

          <div>
            <h3>5. Derechos sobre tus datos personales</h3>

            <p>
              De conformidad con la legislación mexicana
              aplicable en materia de protección de datos
              personales, puedes ejercer tus derechos
              de acceso, rectificación, cancelación y
              oposición, conocidos como derechos ARCO.
            </p>

            <ul>
              <li>
                <strong>Acceso:</strong> conocer qué datos
                personales tenemos sobre ti y cómo los
                utilizamos.
              </li>

              <li>
                <strong>Rectificación:</strong> solicitar
                la corrección de información incorrecta,
                incompleta o desactualizada.
              </li>

              <li>
                <strong>Cancelación:</strong> solicitar
                la eliminación de tus datos personales
                cuando legalmente corresponda.
              </li>

              <li>
                <strong>Oposición:</strong> solicitar
                que tus datos personales no sean utilizados
                para determinadas finalidades, cuando
                resulte procedente.
              </li>
            </ul>

            <p>
              También puedes solicitar la revocación de
              tu consentimiento o la limitación del uso
              y divulgación de tus datos personales,
              conforme a la legislación aplicable.
            </p>

            <p>
              Para ejercer estos derechos, puedes
              comunicarte con nosotros mediante nuestra
              página de{" "}
              <Link href="/contacto">Contacto</Link>.
            </p>

            <p>
              Tu solicitud deberá incluir tu nombre,
              un medio de contacto, la descripción del
              derecho que deseas ejercer y la información
              necesaria para identificar los datos
              correspondientes.
            </p>

            <p>
              Podremos solicitar información adicional
              para verificar tu identidad y proteger
              tus datos contra solicitudes no autorizadas.
              Las solicitudes serán atendidas dentro de
              los plazos establecidos por la legislación
              aplicable.
            </p>
          </div>

          <div>
            <h3>6. Conservación de la información</h3>

            <p>
              Conservamos los datos personales durante
              el tiempo necesario para proporcionar
              nuestros servicios, administrar las cuentas
              de usuario y cumplir con las finalidades
              descritas en esta política.
            </p>

            <p>
              Si solicitas la eliminación de tu cuenta,
              determinada información podrá conservarse
              cuando sea necesaria para cumplir obligaciones
              legales, fiscales, resolver controversias
              o prevenir actividades fraudulentas.
            </p>
          </div>

          <div>
            <h3>7. Seguridad de la información</h3>

            <p>
              Implementamos medidas técnicas y
              organizativas destinadas a proteger tus
              datos personales contra accesos no
              autorizados, pérdida, alteración o
              divulgación indebida.
            </p>

            <p>
              La plataforma utiliza conexiones cifradas
              mediante HTTPS y proveedores especializados
              para la autenticación, almacenamiento
              de información y procesamiento de pagos.
            </p>

            <p>
              Aunque adoptamos medidas razonables de
              seguridad, ningún sistema informático
              puede garantizar una protección absoluta
              frente a todos los riesgos.
            </p>

            <p>
              El usuario también es responsable de
              proteger sus credenciales y evitar
              compartir el acceso a su cuenta.
            </p>
          </div>

          <div>
            <h3>8. Menores de edad</h3>

            <p>
              Simulandum ofrece recursos educativos
              dirigidos a estudiantes y personas que
              buscan prepararse para diferentes exámenes.
            </p>

            <p>
              Los usuarios menores de 18 años deberán
              utilizar la plataforma con el consentimiento
              de su padre, madre o tutor legal.
            </p>

            <p>
              Si un padre, madre o tutor considera que
              un menor ha proporcionado datos personales
              sin la autorización correspondiente,
              podrá contactar con nosotros para solicitar
              la revisión del caso.
            </p>
          </div>

          <div>
            <h3>9. Cambios en esta política</h3>

            <p>
              Simulandum podrá actualizar la presente
              Política de privacidad para reflejar
              modificaciones en sus servicios,
              tecnologías utilizadas o requisitos
              legales.
            </p>

            <p>
              Las modificaciones serán publicadas
              en esta página junto con su fecha
              de actualización.
            </p>

            <p>
              Cuando corresponda, los cambios relevantes
              serán comunicados mediante la plataforma
              o los medios de contacto proporcionados
              por el usuario.
            </p>
          </div>

          <div>
            <h3>10. Contacto</h3>

            <p>
              Si tienes dudas relacionadas con esta
              Política de privacidad, el tratamiento
              de tus datos personales o el ejercicio
              de tus derechos, puedes comunicarte
              con nosotros mediante nuestra página de{" "}
              <Link href="/contacto">Contacto</Link>.
            </p>

            <p>
              También puedes consultar nuestros{" "}
              <Link href="/terminos-y-condiciones">
                Términos y condiciones
              </Link>{" "}
              para conocer las disposiciones relacionadas
              con el uso de nuestros servicios.
            </p>
          </div>

        </div>
      </main>

      <Footer />
    </>
  );
};

export default PrivacyPolicyPage;