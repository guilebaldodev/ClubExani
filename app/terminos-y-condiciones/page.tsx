import Footer from "../ui/landingPage/Footer";
import Header from "../ui/landingPage/LandingHeader";
import Link from "next/link";
import styles from "../politica-de-privacidad/politics.module.css";

const TermsPage = () => {
  return (
    <>
      <Header />

      <main className={styles["legal-page"]}>
        <div className={styles["terms-page-container"]}>

          <header className={styles["legal-header"]}>
            <h1>Términos y condiciones</h1>

            <p className={styles["last-update"]}>
              Última actualización: 4 de diciembre de 2026
            </p>
          </header>

          <div>
            <h3>Información general</h3>

            <p>
              Bienvenido a Simulandum, una plataforma educativa
              digital que ofrece simuladores de examen, guías de
              estudio y otros recursos de preparación académica.
            </p>

            <p>
              Los presentes términos y condiciones regulan el
              acceso y uso de nuestra plataforma, así como la
              adquisición de nuestros productos y servicios
              digitales.
            </p>

            <p>
              Al utilizar Simulandum o realizar una compra,
              aceptas las condiciones aquí establecidas, sin
              perjuicio de los derechos que te correspondan
              conforme a la legislación aplicable.
            </p>
          </div>

          <div>
            <h3>1. Uso de la plataforma</h3>

            <p>
              Al utilizar Simulandum, declaras que tienes al
              menos 18 años o cuentas con el consentimiento
              de tus padres o tutores legales.
            </p>

            <p>
              Te comprometes a utilizar la plataforma con fines
              educativos y de conformidad con las leyes
              aplicables.
            </p>

            <p>No está permitido:</p>

            <ul>
              <li>
                Compartir tu cuenta o credenciales de acceso
                con otras personas.
              </li>

              <li>
                Utilizar bots, scripts u otros métodos
                automatizados para extraer contenido.
              </li>

              <li>
                Reproducir, distribuir o comercializar los
                materiales sin autorización.
              </li>

              <li>
                Manipular el funcionamiento de la plataforma,
                los registros de intentos o los mecanismos
                de acceso.
              </li>
            </ul>
          </div>

          <div>
            <h3>2. Compras y métodos de pago</h3>

            <p>
              Simulandum permite adquirir directamente
              simuladores de examen, paquetes de simuladores
              y guías de estudio digitales.
            </p>

            <p>
              Los precios, características y condiciones de
              acceso de cada producto se muestran en su
              página correspondiente antes de realizar la
              compra.
            </p>

            <p>
              Los pagos son procesados mediante Stripe,
              un proveedor externo de servicios de pago.
              Simulandum no almacena los datos completos
              de las tarjetas bancarias utilizadas durante
              el proceso de compra.
            </p>

            <p>
              Los productos adquiridos estarán disponibles
              en la cuenta del usuario una vez confirmado
              el pago.
            </p>

            <p>
              Los precios podrán actualizarse sin afectar
              las compras previamente realizadas.
            </p>

            <p>
              Las solicitudes de devolución se atenderán
              conforme a nuestra{" "}
              <Link href="/politica-de-devoluciones">
                Política de devoluciones
              </Link>{" "}
              y a la legislación aplicable.
            </p>
          </div>

          <div>
            <h3>3. Simuladores e intentos de uso</h3>

            <p>
              Cada simulador incluye una cantidad determinada
              de intentos, indicada en la descripción del
              producto antes de realizar la compra.
            </p>

            <ul>
              <li>
                Cada simulación iniciada consume un intento
                disponible.
              </li>

              <li>
                Abandonar una simulación antes de finalizarla
                también consume el intento correspondiente.
              </li>

              <li>
                Cuando se agoten los intentos disponibles,
                será necesario adquirir más intentos para
                continuar utilizando el simulador.
              </li>

              <li>
                La compra adicional de un simulador suma
                los nuevos intentos a los que el usuario
                tenga disponibles.
              </li>

              <li>
                Los intentos son personales y no pueden
                transferirse a otras cuentas.
              </li>
            </ul>

            <p>
              Los simuladores adquiridos y sus intentos
              disponibles pueden consultarse desde la
              sección Mis simuladores.
            </p>

            <p>
              Si un problema técnico atribuible a Simulandum
              afecta el uso de un intento, el usuario podrá
              contactar al equipo de soporte para solicitar
              la revisión del caso.
            </p>
          </div>

          <div>
            <h3>4. Paquetes de simuladores</h3>

            <p>
              Los paquetes permiten adquirir varios simuladores
              mediante una sola compra.
            </p>

            <p>
              Los simuladores incluidos y la cantidad de
              intentos correspondientes se indican en la
              descripción de cada paquete.
            </p>

            <p>
              Una vez confirmado el pago, los simuladores
              y sus intentos se agregarán a la cuenta del
              usuario.
            </p>
          </div>

          <div>
            <h3>5. Guías de estudio digitales</h3>

            <p>
              Las guías de estudio son materiales educativos
              digitales en formato PDF, destinados a la
              preparación académica del usuario.
            </p>

            <ul>
              <li>
                La adquisición de una guía proporciona acceso
                a su descarga durante un periodo de 30 días
                naturales a partir de la confirmación del pago.
              </li>

              <li>
                Durante el periodo de acceso, el usuario podrá
                consultar y descargar el material desde la
                sección Mis guías.
              </li>

              <li>
                Una vez finalizado el periodo de acceso,
                será necesario renovarlo para volver a
                descargar la guía desde la plataforma.
              </li>

              <li>
                Los archivos descargados podrán conservarse
                para uso personal y educativo.
              </li>

              <li>
                Las guías podrán incluir simuladores en línea,
                de acuerdo con las características indicadas
                en la descripción de cada producto.
              </li>
            </ul>

            <p>
              La adquisición de una guía no otorga derechos
              de distribución, reproducción comercial,
              reventa o publicación del material.
            </p>
          </div>

          <div>
            <h3>6. Acceso y disponibilidad</h3>

            <p>
              Simulandum realiza esfuerzos razonables para
              mantener la disponibilidad y el funcionamiento
              adecuado de sus servicios.
            </p>

            <p>
              La plataforma podrá experimentar interrupciones
              temporales debido a actualizaciones,
              mantenimientos, problemas técnicos o causas
              ajenas a nuestro control.
            </p>

            <p>
              En caso de presentar problemas relacionados
              con el acceso a un producto adquirido, el
              usuario podrá comunicarse con nuestro equipo
              mediante la sección de{" "}
              <Link href="/contacto">Contacto</Link>.
            </p>
          </div>

          <div>
            <h3>7. Propiedad intelectual</h3>

            <p>
              Los contenidos originales, textos, gráficos,
              interfaces, materiales educativos, simuladores
              y códigos fuente de Simulandum están protegidos
              por la legislación aplicable en materia de
              propiedad intelectual.
            </p>

            <p>
              La adquisición de un producto concede al
              usuario un derecho de uso personal y educativo,
              sin transferir la titularidad de los derechos
              de propiedad intelectual.
            </p>

            <p>
              No se permite copiar, distribuir, publicar,
              revender o comercializar los materiales sin
              autorización previa por escrito.
            </p>

            <p>
              Las marcas y denominaciones pertenecientes a
              terceros corresponden a sus respectivos
              titulares.
            </p>
          </div>

          <div>
            <h3>8. Finalidad educativa y responsabilidad</h3>

            <p>
              Simulandum ofrece materiales de preparación
              académica y simuladores diseñados para apoyar
              el estudio y la práctica de diferentes exámenes.
            </p>

            <p>
              Nuestros materiales no constituyen exámenes
              oficiales ni garantizan que las preguntas
              presentadas coincidan con las de una evaluación
              oficial.
            </p>

            <p>
              Simulandum es una plataforma educativa
              independiente y no representa a las instituciones
              responsables de los exámenes, salvo que se
              indique expresamente lo contrario.
            </p>

            <p>
              La adquisición y utilización de nuestros
              productos no garantiza la aprobación de un
              examen, la admisión a una institución ni la
              obtención de una certificación.
            </p>
          </div>

          <div>
            <h3>9. Protección de datos personales</h3>

            <p>
              El tratamiento de los datos personales se
              encuentra regulado por nuestra{" "}
              <Link href="/politica-de-privacidad">
                Política de privacidad
              </Link>.
            </p>

            <p>
              Simulandum procesa la información necesaria
              para gestionar las cuentas de usuario,
              compras, accesos a productos, historial de
              simulaciones y progreso académico, conforme
              a las finalidades descritas en dicha política.
            </p>
          </div>

          <div>
            <h3>10. Suspensión o terminación del servicio</h3>

            <p>
              Simulandum podrá suspender o restringir el
              acceso a una cuenta cuando se detecten
              incumplimientos de los presentes términos,
              actividades fraudulentas, usos indebidos o
              acciones que comprometan la seguridad de la
              plataforma.
            </p>

            <p>
              Estas medidas se aplicarán de acuerdo con
              las circunstancias del caso y la legislación
              aplicable.
            </p>
          </div>

          <div>
            <h3>11. Actualizaciones de los términos</h3>

            <p>
              Simulandum podrá actualizar los presentes
              términos y condiciones para reflejar cambios
              en sus servicios, funcionalidades o requisitos
              legales.
            </p>

            <p>
              Las modificaciones serán publicadas en esta
              página junto con su fecha de actualización.
              Los cambios no afectarán retroactivamente
              los derechos adquiridos por los usuarios.
            </p>

            <p>
              Los simuladores y los intentos adquiridos
              anteriormente mediante el sistema de monedas
              virtuales permanecerán disponibles en la
              cuenta del usuario.
            </p>
          </div>

          <div>
            <h3>12. Contacto</h3>

            <p>
              Si tienes dudas relacionadas con estos términos
              y condiciones, tus compras o el funcionamiento
              de la plataforma, puedes comunicarte con
              nosotros mediante nuestra página de{" "}
              <Link href="/contacto">Contacto</Link>.
            </p>
          </div>

        </div>
      </main>

      <Footer />
    </>
  );
};

export default TermsPage;