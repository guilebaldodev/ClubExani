import type { Metadata } from "next";
import Footer from "@/app/ui/landingPage/Footer";
import Header from "@/app/ui/landingPage/LandingHeader";
import { connectDB } from "@/app/utils/mongoose";
import Simulador from "@/models/Simulador";
import Guia from "@/models/Guia";
import Paquete from "@/models/Paquete";
import styles from "../blog.module.css";
import Image from "next/image";
import Link from "next/link";
import SimulatorCarousel, { type CarouselProduct } from "@/app/ui/blog/carrousel";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "EXANI-III 2027: Guía y Simuladores | Simulandum",
  description:
    "Conoce qué es el EXANI III, qué áreas evalúa, cómo se estructura y cómo prepararte para ingresar a una especialidad, maestría o doctorado.",

  alternates: {
    canonical: "https://www.simulandum.com/blog/exani-iii",
  },

  openGraph: {
    title: "EXANI-III 2027: Guía y Simuladores | Simulandum",
    description:
      "Conoce la estructura del EXANI III, sus áreas y cómo prepararte con guías en PDF y simuladores.",
    url: "https://www.simulandum.com/blog/exani-iii",
    images: ["/og.png"],
  },
};

const GENERALES = [
  "exani-iii-diagnostico",
  "simulador-exani-iii-1",
  "simulador-exani-iii-2",
  "simulador-exani-iii-3",
];

const AREAS = [
  "exani-iii-metodologia-de-la-investigacion",
  "exani-iii-comprension-lectora",
  "exani-iii-redaccion-indirecta",
  "exani-iii-pensamiento-matematico",
];

const PAQUETES = [
  "paquete-3-simuladores-exani-iii",
  "paquete-7-simuladores-exani-iii",
];

type ProductRow = Omit<CarouselProduct, "_id" | "tipoProducto"> & {
  _id: { toString(): string };
};

function ordenarProductos(
  rows: ProductRow[],
  slugs: string[],
  tipoProducto: CarouselProduct["tipoProducto"]
): CarouselProduct[] {
  const bySlug = new Map(rows.map((row) => [row.slug, row]));
  return slugs.flatMap((slug) => {
    const row = bySlug.get(slug);
    if (!row) return [];
    return [{
      _id: row._id.toString(),
      titulo: row.titulo,
      slug: row.slug,
      imagen: row.imagen,
      categoria: row.categoria,
      precio: row.precio,
      precio_descuento: row.precio_descuento ?? null,
      totalPreguntas: row.totalPreguntas,
      tiempo: row.tiempo,
      paginas: row.paginas,
      tipo: row.tipo,
      tipoProducto,
    }];
  });
}

const Page = async () => {
  await connectDB();
  const fields = "_id titulo slug imagen categoria precio precio_descuento totalPreguntas";
  const [simuladores, paquetes, guias] = await Promise.all([
    Simulador.find({ activo: true, slug: { $in: [...GENERALES, ...AREAS] } })
      .select(`${fields} tiempo tipo`).lean<ProductRow[]>(),
    Paquete.find({ activo: true, slug: { $in: PAQUETES } })
      .select(fields).lean<ProductRow[]>(),
    Guia.find({ activo: true, examen: "EXANI III" })
      .select(`${fields} paginas`).lean<ProductRow[]>(),
  ]);

  const guiasExani = ordenarProductos(
    guias,
    guias
      .sort((a, b) => b.precio - a.precio || a.titulo.localeCompare(b.titulo, "es"))
      .map((guia) => guia.slug),
    "guia"
  );
  const simuladoresGenerales = ordenarProductos(simuladores, GENERALES, "simulador");
  const simuladoresPorArea = ordenarProductos(simuladores, AREAS, "simulador");
  const paquetesExani = ordenarProductos(paquetes, PAQUETES, "paquete");

  return (
    <>
      <Header />

      {/* =====================================================
          HERO
      ====================================================== */}

      <div className={styles["blog-header"]}>
        <div className={styles["overlay"]}>
          <div className={styles["blog-header-texts"]}>
            <h3>EXAMEN CENEVAL</h3>

            <h1 className={styles["article-main-title"]}>
              EXANI-III 2027: guía completa para aspirantes a posgrado
            </h1>

            <div className={styles["brands"]}>
              <div className={styles["brand"]}>
                <Image
                  width={50}
                  height={50}
                  src="/layout/logo.png"
                  alt="Logo de Simulandum"
                />
                <span>Simulandum</span>
              </div>

              <div className={styles["brand"]}>
                <Image
                  width={40}
                  height={40}
                  src="/layout/ceneval.png"
                  alt="Ceneval"
                />
                <span>EXANI III</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================
          INTRODUCCIÓN
      ====================================================== */}

      <div className={styles["blog-container"]}>
        <p className={styles["article-intro"]}>
          El{" "}
          <strong>
            Examen Nacional de Ingreso al Posgrado (EXANI III)
          </strong>{" "}
          es una evaluación utilizada por instituciones de educación superior
          como parte de sus procesos de admisión a programas de{" "}
          <strong>especialidad, maestría y doctorado</strong>.
        </p>

        <p>
          Si vas a presentar el EXANI III durante <strong>2027</strong>,
          conocer su estructura antes de comenzar a estudiar puede ayudarte a
          organizar mejor tu preparación y evitar dedicar el mismo tiempo a
          todas las áreas.
        </p>

        <p>
          En esta guía conocerás qué evalúa el examen, cómo se distribuyen sus
          áreas y cómo puedes utilizar simuladores para detectar tus fortalezas
          y debilidades antes de la aplicación.
        </p>

        {/* =====================================================
            QUÉ ES
        ====================================================== */}

        <p>
          <Link href="/simuladores/exani-iii-diagnostico" className={styles["link"]}>
            <strong>Realiza el diagnóstico gratuito del EXANI-III</strong>
          </Link> para conocer tu nivel inicial antes de organizar tu estudio.
        </p>

        <h2>¿Qué es el EXANI III?</h2>

        <p>
          El EXANI III es una evaluación desarrollada por el{" "}
          <strong>Ceneval</strong> para medir habilidades académicas que pueden
          ser relevantes para el desempeño de un estudiante durante sus
          estudios de posgrado.
        </p>

        <p>
          Puede ser solicitado por universidades, centros de investigación y
          otras instituciones como uno de los elementos dentro de su proceso de
          selección. Sin embargo, cada institución determina la importancia que
          tendrá el resultado y los criterios que utilizará para admitir a sus
          aspirantes.
        </p>

        <h2>¿A quién está dirigido?</h2>

        <p>
          Está dirigido principalmente a personas que han concluido estudios de
          nivel superior y desean continuar su formación académica.
        </p>

        <ul>
          <li>
            Aspirantes a una <strong>especialidad</strong>.
          </li>

          <li>
            Aspirantes a una <strong>maestría</strong>.
          </li>

          <li>
            Aspirantes a un <strong>doctorado</strong>.
          </li>

          <li>
            Profesionistas que desean conocer su desempeño en las habilidades
            evaluadas por el examen.
          </li>
        </ul>

        {/* =====================================================
            ESTRUCTURA
        ====================================================== */}

        <h2>¿Cómo está estructurado el EXANI III?</h2>

        <p>
          El puntaje global del EXANI III se obtiene a partir de cuatro áreas.
          Cada una contiene <strong>30 reactivos</strong>, para un total de{" "}
          <strong>120 reactivos que forman parte del puntaje global</strong>.
        </p>

        <div className={styles["table-wrapper"]}>
          <table className={styles["article-table"]}>
            <thead>
              <tr>
                <th>Área</th>
                <th>Reactivos</th>
                <th>Qué evalúa</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td>Metodología de la investigación</td>
                <td>30</td>
                <td>
                  Comprensión de conceptos y procesos utilizados en
                  investigación.
                </td>
              </tr>

              <tr>
                <td>Comprensión lectora</td>
                <td>30</td>
                <td>
                  Interpretación, análisis y comprensión de diferentes textos.
                </td>
              </tr>

              <tr>
                <td>Redacción indirecta</td>
                <td>30</td>
                <td>
                  Uso adecuado del lenguaje escrito y reconocimiento de
                  estructuras correctas.
                </td>
              </tr>

              <tr>
                <td>Pensamiento matemático</td>
                <td>30</td>
                <td>
                  Razonamiento cuantitativo y resolución de problemas.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <p>
          Además, el examen incluye una sección de <strong>inglés</strong>. Esta
          sección permite conocer el nivel de comprensión del idioma del
          sustentante, pero su resultado no forma parte del puntaje global del
          EXANI III.
        </p>

        {/* ÚNICO BLOQUE AZUL */}

        <div className={styles["info-box"]}>
          <strong>Dato importante</strong>

          <p>
            Las cuatro áreas principales aportan al puntaje global. Por eso,
            obtener un buen resultado no depende únicamente de dominar una
            materia: conviene mantener un desempeño equilibrado entre
            Metodología, Comprensión Lectora, Redacción Indirecta y Pensamiento
            Matemático.
          </p>
        </div>
      </div>

      {/* =====================================================
          GUÍAS DE ESTUDIO
      ====================================================== */}

      {guiasExani.length > 0 && (
        <section className={styles["article-wide-section"]}>
          <div className={styles["section-heading"]}>
            <h2>Guías de estudio para el EXANI-III 2027</h2>
            <p>
              La guía general reúne las cuatro áreas que cuentan para tu puntaje
              global. Si quieres reforzar una en particular, elige una guía por
              área. Cada guía incluye ejercicios en PDF, respuestas comentadas y
              acceso a simuladores en línea.
            </p>
          </div>

          <SimulatorCarousel simulators={guiasExani} />
        </section>
      )}

      {/* =====================================================
          CARRUSEL 1
      ====================================================== */}

      <section className={styles["article-wide-section"]}>
        <div className={styles["section-heading"]}>
          <h2>Practica con simuladores completos del EXANI III</h2>

          <p>
            Puedes comenzar con un diagnóstico y después realizar simulaciones
            completas para medir tu progreso.
          </p>
        </div>

        <SimulatorCarousel simulators={simuladoresGenerales} />
      </section>

      {/* =====================================================
          QUÉ EVALÚA CADA ÁREA
      ====================================================== */}

      <div className={styles["blog-container"]}>
        <h2>¿Qué evalúa cada área del EXANI-III?</h2>
        <p>El EXANI-III evalúa cuatro áreas que requieren diferentes habilidades y estrategias de preparación.</p>

        <h3>Metodología de la investigación</h3>
        <p>Evalúa conocimientos sobre problemas de investigación, objetivos, hipótesis, variables, diseños metodológicos y análisis de información. Es importante comprender cómo se aplican estos conceptos en situaciones de investigación.</p>

        <h3>Comprensión lectora</h3>
        <p>Evalúa la capacidad de interpretar textos, identificar ideas principales, establecer relaciones entre fragmentos y reconocer el propósito del autor. La precisión al identificar información relevante es fundamental.</p>

        <h3>Redacción indirecta</h3>
        <p>Evalúa la capacidad de reconocer la forma adecuada de expresar ideas por escrito, considerando aspectos de coherencia, cohesión, gramática y ortografía. Los reactivos requieren identificar la opción mejor redactada.</p>

        <h3>Pensamiento matemático</h3>
        <p>Evalúa el razonamiento matemático y la resolución de problemas mediante la interpretación de datos, la selección de procedimientos y la aplicación de conceptos matemáticos.</p>

      </div>

      {/* =====================================================
          CARRUSEL 2
      ====================================================== */}

      <section className={styles["article-wide-section"]}>
        <div className={styles["section-heading"]}>
          <h2>Practica por área</h2>

          <p>
            Si ya sabes dónde necesitas mejorar, puedes concentrar tu práctica
            en una sección específica del EXANI III.
          </p>
        </div>

        <SimulatorCarousel simulators={simuladoresPorArea} />
      </section>

      {/* =====================================================
          FECHAS 2027
      ====================================================== */}

      <div className={styles["blog-container"]}>
        <h2>Fechas del EXANI-III 2027</h2>

        <p>
          Ceneval ha publicado cuatro aplicaciones nacionales para 2027 en la
          modalidad Examen desde casa. El registro se realiza directamente
          con Ceneval.
        </p>

        <div className={styles["table-wrapper"]}>
          <table className={styles["article-table"]}>
            <thead>
              <tr>
                <th>Periodo de registro</th>
                <th>Aplicación</th>
                <th>Resultados</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>23 nov. 2026 – 18 ene. 2027</td><td>20 de febrero</td><td>5 de marzo</td></tr>
              <tr><td>15 feb. – 22 mar. 2027</td><td>24 de abril</td><td>7 de mayo</td></tr>
              <tr><td>10 may. – 14 jun. 2027</td><td>17 de julio</td><td>30 de julio</td></tr>
              <tr><td>9 ago. – 13 sep. 2027</td><td>16 de octubre</td><td>29 de octubre</td></tr>
            </tbody>
          </table>
        </div>



        {/* =====================================================
            CÓMO PREPARARSE
        ====================================================== */}

        <h2>¿Cómo prepararte para el EXANI III?</h2>

        <p>
          La preparación puede ser mucho más eficiente si primero conoces tu
          nivel actual. Empezar a estudiar sin saber cuáles son tus debilidades
          puede hacer que inviertas demasiado tiempo en contenidos que ya
          dominas.
        </p>

        <ol>
          <li>
            <strong><Link href="/simuladores/exani-iii-diagnostico" className={styles["link"]}>Realiza una prueba diagnóstica gratuita.</Link></strong> Úsala para
            identificar en qué áreas tienes mayores dificultades.
          </li>

          <li>
            <strong>Organiza tu estudio por áreas.</strong> Dedica más tiempo a
            aquellas donde obtuviste menor desempeño.
          </li>

          <li>
            <strong>Combina teoría y preguntas.</strong> Después de estudiar un
            tema, intenta resolver reactivos relacionados.
          </li>

          <li>
            <strong>Revisa tus errores.</strong> No basta con conocer tu
            puntuación; identifica por qué elegiste una respuesta incorrecta.
          </li>

          <li>
            <strong>Realiza simulacros completos.</strong> Cuando hayas
            reforzado tus áreas débiles, mide nuevamente tu desempeño.
          </li>
        </ol>

        <p>
          Este proceso permite convertir cada simulación en una herramienta de
          estudio, en lugar de limitarte únicamente a responder preguntas una
          tras otra.
        </p>
      </div>

      {paquetesExani.length > 0 && (
        <section className={styles["article-wide-section"]}>
          <div className={styles["section-heading"]}>
            <h2>Paquetes de simuladores EXANI-III</h2>
            <p>Reúne simuladores completos y práctica por área en una sola compra, según el paquete que elijas.</p>
          </div>
          <SimulatorCarousel simulators={paquetesExani} />
        </section>
      )}

      <div className={styles["blog-container"]}>
        {/* =====================================================
            FAQ
        ====================================================== */}

        <h2>Preguntas frecuentes sobre el EXANI III</h2>

        <div className={styles["faq-list"]}>
          <details>
            <summary>
              ¿Todas las universidades piden el EXANI III?
            </summary>

            <p>
              No. Cada universidad y programa de posgrado determina sus propios
              requisitos de admisión. Algunas utilizan EXANI III y otras
              emplean evaluaciones o procesos diferentes.
            </p>
          </details>

          <details>
            <summary>¿El inglés cuenta para el puntaje global?</summary>

            <p>
              No. La sección de inglés permite conocer el desempeño del
              sustentante en esta área, pero no forma parte del cálculo del
              puntaje global.
            </p>
          </details>

          <details>
            <summary>
              ¿Cuál es el área más difícil del EXANI III?
            </summary>

            <p>
              Depende de cada sustentante. Una persona con experiencia en
              investigación puede tener facilidad en Metodología y mayor
              dificultad en Pensamiento Matemático, mientras que para otra
              persona puede ocurrir lo contrario.
            </p>
          </details>

          <details>
            <summary>
              ¿Conviene hacer simulacros completos o practicar por área?
            </summary>

            <p>
              Lo mejor es combinar ambas formas de práctica. Primero puedes
              reforzar áreas específicas y después utilizar simulacros completos
              para medir tu progreso general.
            </p>
          </details>

          <details>
            <summary>
              ¿Cuánto tiempo debería estudiar para el EXANI III?
            </summary>

            <p>
              Depende de tu nivel inicial y del tiempo disponible antes del
              examen. Una prueba diagnóstica puede ayudarte a decidir qué áreas
              requieren más preparación.
            </p>
          </details>
        </div>

      </div>

 

      <Footer />
    </>
  );
};

export default Page;