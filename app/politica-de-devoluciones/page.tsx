import Footer from "../ui/landingPage/Footer";
import Header from "../ui/landingPage/LandingHeader";
import Link from "next/link";
import styles from "../politica-de-privacidad/politics.module.css";

const ReturnsPolicyPage = () => {
  return (
    <>
      <Header />

      <main className={styles["legal-page"]}>
        <div className={styles["terms-page-container"]}>

          <header className={styles["legal-header"]}>
            <h1>Política de devoluciones</h1>

            <p className={styles["last-update"]}>
              Última actualización: 4 de diciembre de 2026
            </p>
          </header>

          <div>
            <h3>Información general</h3>

            <p>
              La presente Política de devoluciones establece
              las condiciones bajo las cuales se gestionan
              las solicitudes de devolución y reembolso de
              los productos digitales adquiridos en Simulandum.
            </p>

            <p>
              Estas condiciones se aplican sin perjuicio de
              los derechos que correspondan al consumidor
              conforme a la legislación aplicable.
            </p>
          </div>

          <div>
            <h3>1. Naturaleza de los productos</h3>

            <p>
              Simulandum comercializa productos educativos
              digitales que se habilitan en la cuenta del
              usuario una vez confirmado el pago.
            </p>

            <p>Estos productos incluyen:</p>

            <ul>
              <li>
                Simuladores de examen con una cantidad
                determinada de intentos de uso.
              </li>

              <li>
                Paquetes que incluyen varios simuladores
                de examen.
              </li>

              <li>
                Guías de estudio digitales en formato PDF,
                que pueden incluir simuladores en línea.
              </li>
            </ul>

            <p>
              Las características, condiciones de acceso
              y precios de cada producto se indican antes
              de realizar la compra.
            </p>
          </div>

          <div>
            <h3>2. Condiciones generales de devolución</h3>

            <p>
              Debido a la naturaleza digital de nuestros
              productos, las solicitudes de devolución
              serán evaluadas considerando las condiciones
              de la compra, el acceso al contenido y el
              uso de los productos adquiridos.
            </p>

            <p>
              Salvo cuando la legislación aplicable
              establezca lo contrario, generalmente no
              procederán las devoluciones por:
            </p>

            <ul>
              <li>
                Simuladores cuyos intentos hayan sido
                utilizados total o parcialmente.
              </li>

              <li>
                Paquetes cuyos simuladores hayan sido
                utilizados.
              </li>

              <li>
                Guías de estudio que ya hayan sido
                descargadas.
              </li>

              <li>
                Vencimiento del periodo de acceso a
                una guía de estudio.
              </li>

              <li>
                Resultados académicos distintos a los
                esperados por el usuario.
              </li>

              <li>
                Abandono voluntario de una simulación
                después de haberla iniciado.
              </li>
            </ul>

            <p>
              Estas condiciones no limitan los derechos
              del consumidor cuando exista un incumplimiento,
              defecto del producto u otra causa de devolución
              reconocida por la legislación aplicable.
            </p>
          </div>

          <div>
            <h3>3. Casos en los que puede proceder un reembolso</h3>

            <p>
              Simulandum podrá realizar un reembolso o
              aplicar una solución correspondiente cuando
              se presente alguna de las siguientes situaciones:
            </p>

            <ul>
              <li>
                Cobros duplicados por un error durante
                el procesamiento del pago.
              </li>

              <li>
                Productos adquiridos que no hayan sido
                acreditados correctamente en la cuenta
                del usuario.
              </li>

              <li>
                Problemas técnicos atribuibles a Simulandum
                que impidan utilizar el producto adquirido.
              </li>

              <li>
                Productos que no correspondan con las
                características ofrecidas al momento
                de la compra.
              </li>

              <li>
                Compras accidentales cuyos productos
                no hayan sido utilizados ni descargados,
                previa revisión de la solicitud.
              </li>

              <li>
                Cualquier otro supuesto previsto por
                la legislación aplicable.
              </li>
            </ul>

            <p>
              Cada solicitud será revisada individualmente
              para determinar la solución correspondiente.
            </p>
          </div>

          <div>
            <h3>4. Problemas técnicos durante una simulación</h3>

            <p>
              Cada simulación iniciada consume un intento
              disponible, incluso cuando el usuario decide
              abandonarla antes de finalizar.
            </p>

            <p>
              Si un intento se pierde debido a un problema
              técnico atribuible a Simulandum, el usuario
              podrá solicitar una revisión del incidente.
            </p>

            <p>
              Cuando corresponda, Simulandum podrá restablecer
              el intento afectado, corregir el problema o
              proporcionar otra solución adecuada, sin
              limitar los derechos legales del consumidor.
            </p>
          </div>

          <div>
            <h3>5. Solicitud de devolución</h3>

            <p>
              Para solicitar una devolución o reportar un
              problema relacionado con una compra, el usuario
              deberá comunicarse con nuestro equipo mediante
              la página de{" "}
              <Link href="/contacto">Contacto</Link>.
            </p>

            <p>
              Recomendamos realizar la solicitud dentro de
              los primeros 3 días naturales posteriores a
              la compra o a la detección del problema,
              sin perjuicio de los plazos establecidos
              por la legislación aplicable.
            </p>

            <p>
              Para facilitar la revisión, recomendamos
              proporcionar la siguiente información:
            </p>

            <ul>
              <li>
                Nombre del usuario.
              </li>

              <li>
                Correo electrónico asociado a la cuenta
                de Simulandum.
              </li>

              <li>
                Nombre del producto adquirido.
              </li>

              <li>
                Fecha e importe de la compra.
              </li>

              <li>
                Comprobante o referencia de la transacción,
                si se encuentra disponible.
              </li>

              <li>
                Descripción del problema o motivo de
                la solicitud.
              </li>
            </ul>

            <p>
              Nuestro equipo revisará la información
              proporcionada y comunicará al usuario
              la resolución de su solicitud.
            </p>
          </div>

          <div>
            <h3>6. Procesamiento de reembolsos</h3>

            <p>
              Los pagos realizados en Simulandum son
              procesados mediante Stripe.
            </p>

            <p>
              Cuando se apruebe un reembolso, este se
              procesará preferentemente a través del
              método de pago utilizado en la compra
              original.
            </p>

            <p>
              El tiempo necesario para que el importe
              se refleje en la cuenta del usuario puede
              variar dependiendo del método de pago
              y de la institución financiera correspondiente.
            </p>

            <p>
              Cuando se realice un reembolso total,
              Simulandum podrá retirar el acceso a los
              productos e intentos correspondientes a
              la compra reembolsada.
            </p>

            <p>
              Los productos e intentos adquiridos mediante
              otras compras no se verán afectados.
            </p>
          </div>

          <div>
            <h3>7. Actualizaciones de esta política</h3>

            <p>
              Simulandum podrá actualizar la presente
              Política de devoluciones para reflejar
              cambios en sus productos, servicios,
              métodos de pago o requisitos legales.
            </p>

            <p>
              Las modificaciones serán publicadas en
              esta página junto con su fecha de
              actualización, sin afectar retroactivamente
              los derechos adquiridos por los usuarios.
            </p>
          </div>

          <div>
            <h3>8. Contacto</h3>

            <p>
              Si tienes dudas relacionadas con una compra,
              devolución o reembolso, puedes comunicarte
              con nosotros mediante nuestra página de{" "}
              <Link href="/contacto">Contacto</Link>.
            </p>

            <p>
              También puedes consultar nuestros{" "}
              <Link href="/terminos-y-condiciones">
                Términos y condiciones
              </Link>{" "}
              y nuestra{" "}
              <Link href="/politica-de-privacidad">
                Política de privacidad
              </Link>.
            </p>
          </div>

        </div>
      </main>

      <Footer />
    </>
  );
};

export default ReturnsPolicyPage;