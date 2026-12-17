import { metadataPagina } from "@/app/utils/seo";
import { datosArticulo, migas } from "@/app/utils/datosEstructurados";
import JsonLd from "@/app/ui/JsonLd";
import Footer from "@/app/ui/landingPage/Footer";
import Header from "@/app/ui/landingPage/LandingHeader";
import styles from "../blog.module.css";
import Image from "next/image";
import SimulatorCarousel, { type CarouselProduct } from "@/app/ui/blog/carrousel";

import Link from "next/link";

import { obtenerGuiasPublicas, obtenerPaquetesPublicos, obtenerSimuladoresPublicos } from "@/app/utils/catalogoPublico";

export const dynamic = "force-dynamic";

const title = "CSCA 2027: guía completa del examen";
const seo = {
  title,
  description: "Conoce las materias del CSCA, los idiomas disponibles, las fechas de aplicación, los costos y cómo prepararte para ingresar a una universidad en China.",
  path: "/blog/csca",
  image: "/landing/csca-blog.jpg",
};
export const metadata = metadataPagina({ ...seo, article: true });

function Seccion({ titulo, texto, productos }: {
  titulo: string;
  texto: string;
  productos: CarouselProduct[];
}) {
  if (!productos.length) return null;
  return (
    <section className={styles["article-wide-section"]}>
      <div className={styles["section-heading"]}>
        <h2>{titulo}</h2>
        <p>{texto}</p>
      </div>
      <SimulatorCarousel simulators={productos} />
    </section>
  );
}

export default async function Page() {
  const [sims, guias, paquetes] = await Promise.all([
    obtenerSimuladoresPublicos().catch(() => []), obtenerGuiasPublicas().catch(() => []), obtenerPaquetesPublicos().catch(() => []),
  ]);
  const examenes = sims.filter(p => p.examen === "CSCA");
  const diagnostico = examenes.find(p => p.tipo === "Diagnostico");
  const inicio = diagnostico?.slug ? "/simuladores/" + diagnostico.slug : "/simuladores?examen=CSCA";
  return (
    <>
      <JsonLd data={[datosArticulo(seo.path, seo.title, seo.description, seo.image), migas(seo.path, { name: "Blog", path: "/blog" }, seo.title)]} />
      <Header />
      <div className={styles["blog-header"]} style={{ backgroundImage: `url(${seo.image})`, backgroundPosition: "center" }}>
        <div className={styles.overlay}>
          <div className={styles["blog-header-texts"]}>
            <h3>INGRESO A UNIVERSIDADES EN CHINA</h3>
            <h1 className={styles["article-main-title"]}>{title}</h1>
            <div className={styles.brands}>
              <div className={styles.brand}>
                <Image width={50} height={50} src="/layout/logo.png" alt="" />
                <span>Simulandum</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={styles["blog-container"]}>
        <p className={styles["article-intro"]}>
          Si quieres cursar una licenciatura en China en 2027, es posible que la universidad te pida los resultados del <strong>China Scholastic Competency Assessment (CSCA)</strong> como parte de tu solicitud de ingreso.
        </p>
        <p>¿Tienes que presentar Física si quieres estudiar Administración? ¿Puedes resolver Matemáticas en inglés? La respuesta depende de la carrera, la universidad y el idioma de enseñanza. En esta guía encontrarás cómo identificar las pruebas que te corresponden, cuánto tiempo tendrás para resolverlas y qué temas conviene repasar.</p>

        <h2>¿Qué es el CSCA y a quién está dirigido?</h2>
        <p>El CSCA es una evaluación académica dirigida a estudiantes internacionales que buscan ingresar a programas de licenciatura en China. Las universidades utilizan los resultados por materia para valorar si el aspirante cuenta con los conocimientos necesarios para iniciar sus estudios.</p>
        <p>Si estás por terminar el bachillerato y te interesa más de una carrera, compara los requisitos antes de inscribirte. Incluso dentro de una misma universidad, dos programas impartidos en inglés pueden pedir combinaciones distintas.</p>

        <h2>¿Qué materias debes presentar según tu carrera?</h2>
        <p>Estos ejemplos de requisitos de admisión ilustran cómo interpretar la lista de materias de un programa. La combinación puede cambiar entre universidades.</p>
        <div className={styles["table-wrapper"]}>
          <table className={styles["article-table"]}>
            <thead><tr><th>Licenciatura</th><th>Idioma de enseñanza</th><th>Pruebas solicitadas en el ejemplo</th></tr></thead>
            <tbody>
              <tr><td>Administración de Empresas</td><td>Inglés</td><td>Matemáticas</td></tr>
              <tr><td>Ingeniería Aeroespacial</td><td>Inglés</td><td>Matemáticas y Física</td></tr>
              <tr><td>Ciencia e Ingeniería de Materiales</td><td>Inglés</td><td>Matemáticas y una a elegir entre Física y Química</td></tr>
              <tr><td>Economía y Comercio Internacional</td><td>Chino</td><td>Matemáticas y Chino para Humanidades</td></tr>
            </tbody>
          </table>
        </div>
        <div className={styles["info-box"]}>
          <strong>Si vas a solicitar ingreso a dos carreras</strong>
          <p>En el ejemplo anterior, Matemáticas y Física cubren los requisitos de ambas ingenierías. Elegir Química en lugar de Física te serviría para Materiales, pero te faltaría una prueba para Aeroespacial.</p>
        </div>

        <h2>¿Cómo está estructurado el CSCA?</h2>
        <p>Cada materia tiene su propio límite de tiempo y se califica en una escala de 0 a 100 puntos. Las preguntas son de opción múltiple. La prueba de chino académico tiene dos variantes, una para humanidades y otra para ciencias e ingeniería.</p>
        <div className={styles["table-wrapper"]}>
          <table className={styles["article-table"]}>
            <thead><tr><th>Materia</th><th>Reactivos</th><th>Duración</th><th>Idioma</th></tr></thead>
            <tbody>
              <tr><td>Matemáticas</td><td>48</td><td>60 minutos</td><td>Chino o inglés</td></tr>
              <tr><td>Física</td><td>48</td><td>60 minutos</td><td>Chino o inglés</td></tr>
              <tr><td>Química</td><td>48</td><td>60 minutos</td><td>Chino o inglés</td></tr>
              <tr><td>Chino académico</td><td>80</td><td>90 minutos</td><td>Chino</td></tr>
            </tbody>
          </table>
        </div>
        <p>En Matemáticas, Física y Química dispones de <strong>un minuto y quince segundos por pregunta</strong> en promedio. Para practicar ese ritmo, prueba con un bloque de 12 reactivos en 15 minutos. Después revisa qué problemas te tomaron más tiempo y por qué.</p>

        <h2>¿Qué temas se evalúan en el CSCA?</h2>
        <h3>Matemáticas (Mathematics)</h3>
        <p>El temario abarca conjuntos y desigualdades, funciones, geometría y álgebra, probabilidad y estadística. Conviene practicar la interpretación de gráficas y el paso de una representación a otra. Por ejemplo, si conoces las raíces de una función cuadrática, ¿cómo identificas los intervalos en los que la gráfica queda por debajo del eje horizontal?</p>
        <h3>Física (Physics)</h3>
        <p>Incluye mecánica, electromagnetismo, termodinámica, óptica y física moderna. En mecánica, una misma gráfica de velocidad contra tiempo permite responder preguntas distintas. La pendiente indica la aceleración y el área con signo representa el desplazamiento.</p>
        <h3>Química (Chemistry)</h3>
        <p>Repasa estructura atómica, tabla periódica, enlaces, cálculos con moles, reacciones químicas y fundamentos de química orgánica. Para identificar el reactivo limitante, empieza por balancear la ecuación y compara los moles disponibles de cada sustancia con su coeficiente.</p>
        <h3>Chino académico (Professional Chinese)</h3>
        <p>Evalúa la comprensión del lenguaje utilizado en el ámbito universitario. La variante depende del área de estudios. Si tu programa la solicita, identifica cuál te corresponde antes de elegir el material de preparación.</p>
      </div>

      <Seccion titulo="Guías de estudio para el CSCA 2027"
        texto="Las guías de Simulandum desarrollan Matemáticas, Física y Química en inglés. Cada materia combina ejemplos resueltos paso a paso con dos exámenes de práctica y respuestas explicadas."
        productos={guias.filter(p => p.examen === "CSCA").map(p => ({ ...p, tipoProducto: "guia" }))} />

      <div className={styles["blog-container"]}>
        <h2>Fechas de aplicación y costos del CSCA 2027</h2>
        <p>Entre los periodos de aplicación previstos para el primer semestre de 2027 se encuentran <strong>enero, marzo y abril</strong>. Antes de elegir una sesión, identifica la fecha límite para entregar tus resultados. El cierre de la solicitud de ingreso y el registro al examen son trámites distintos.</p>
        <p>Usa estas tarifas en yuanes chinos como referencia para calcular tu presupuesto. Confirma el importe y el horario de tu sesión al registrarte.</p>
        <div className={styles["table-wrapper"]}>
          <table className={styles["article-table"]}>
            <thead><tr><th>Materias por inscripción</th><th>Costo de referencia</th></tr></thead>
            <tbody>
              <tr><td>Una materia</td><td>450 RMB</td></tr>
              <tr><td>Dos o más materias</td><td>700 RMB en total</td></tr>
            </tbody>
          </table>
        </div>
        <h2>¿Cómo prepararte para el CSCA en inglés?</h2>
        <p>Empieza con el <Link className={styles.link} href={inicio}>{diagnostico ? "diagnóstico gratuito del CSCA" : "catálogo de simuladores CSCA"}</Link>. Al revisar tus resultados, intenta resolver de nuevo cada pregunta que fallaste sin consultar la explicación. Así podrás distinguir si te faltó tiempo, si necesitas repasar un concepto o si interpretaste mal el enunciado.</p>
        <div className={styles["info-box"]}>
          <strong>Ejemplo de una pregunta de Física</strong>
          <p lang="en">A student walks 60 m east and then 60 m west in 40 seconds. What is the magnitude of the average velocity?</p>
          <p>Si obtuviste 3 m/s, calculaste la rapidez media (<em>average speed</em>) al dividir los 120 metros recorridos entre 40 segundos. La pregunta pide la magnitud de la velocidad media (<em>average velocity</em>). Como el estudiante regresa al punto de partida, su desplazamiento es cero y la respuesta es <strong>0 m/s</strong>.</p>
        </div>
        <p>Si confundiste los términos en inglés, anota cada uno junto a la fórmula correspondiente. Si conocías la diferencia pero usaste la distancia total, dibuja el recorrido y marca las posiciones inicial y final antes de calcular.</p>
      </div>

      <Seccion titulo="Diagnóstico y simuladores por materia"
        texto="Haz el diagnóstico para elegir qué repasar primero. Después practica con el examen de 48 preguntas de tu materia y utiliza el de 100 para resolver más ejercicios con retroalimentación."
        productos={examenes.slice().sort((a, b) => Number(b.tipo === "Diagnostico") - Number(a.tipo === "Diagnostico"))
          .map(p => ({ ...p, tipoProducto: "simulador" }))} />
      <Seccion titulo="Paquetes de simuladores CSCA"
        texto="Si ya tienes tus apuntes y quieres practicar las tres materias, el paquete reúne seis simuladores con 444 preguntas en inglés. Al terminar cada intento puedes consultar tus resultados y las explicaciones."
        productos={paquetes.filter(p => p.examen === "CSCA").map(p => ({ ...p, tipoProducto: "paquete" }))} />

      <div className={styles["blog-container"]}>
        <h2>Preguntas frecuentes sobre el CSCA</h2>
        <div className={styles["faq-list"]}>
          <details>
            <summary>¿Puedo presentar el CSCA en inglés?</summary>
            <p>Sí. Matemáticas, Física y Química tienen versión en inglés. Comprueba que tu programa acepte esa versión antes de inscribirte.</p>
          </details>
          <details>
            <summary>¿Debo presentar Física y Química para estudiar ingeniería?</summary>
            <p>Depende de la especialidad. Algunas carreras exigen Física junto con Matemáticas y otras permiten elegir entre Física y Química. Revisa los requisitos de cada opción que te interesa.</p>
          </details>
          <details>
            <summary>¿Qué puntaje necesito para ingresar?</summary>
            <p>Cada universidad establece sus criterios de admisión. Si el programa indica un mínimo por materia, compara tus resultados con cada requisito por separado.</p>
          </details>
          <details>
            <summary>¿Por qué hay simuladores de 100 preguntas si el examen tiene 48?</summary>
            <p>El de 48 permite ensayar el ritmo de una prueba. El de 100 amplía la práctica con preguntas adicionales para reforzar los temas que te cuestan más trabajo.</p>
          </details>
          <details>
            <summary>¿Cuál es la diferencia entre la guía completa y el paquete de simuladores?</summary>
            <p>El paquete está pensado para practicar en línea. La <Link href="/guias/csca">Guía Completa CSCA 2027</Link> incluye esos mismos seis simuladores y añade el PDF con teoría, ejemplos y exámenes de práctica de Matemáticas, Física y Química. Puedes adquirir la guía completa sin comprar el paquete aparte.</p>
          </details>
        </div>
      </div>
      <Footer />
    </>
  );
}
