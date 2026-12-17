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

const title = "CSCA 2027: guía del examen de ingreso a universidades en China";
const seo = {
  title,
  description: "Conoce qué evalúa el CSCA, en qué idioma puedes presentarlo y cómo preparar Matemáticas, Física y Química con Simulandum.",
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
          El <strong>China Scholastic Competency Assessment (CSCA)</strong> evalúa la preparación académica de estudiantes internacionales que solicitan ingreso a una licenciatura en China. Para organizar tu estudio, empieza por identificar las materias que exige tu carrera y el idioma en que vas a presentarlas.
        </p>
        <h2>¿Qué materias evalúa el CSCA?</h2>
        <p>La combinación de pruebas depende de la universidad y del programa. Matemáticas, Física y Química tienen versiones en chino e inglés. Los programas impartidos en chino también pueden pedir una prueba de chino académico, con una variante para humanidades y otra para ciencias.</p>
        <h2>¿Cómo es el examen?</h2>
        <p>Las pruebas de Matemáticas, Física y Química se presentan por separado. Cada una dura 60 minutos. Si vas a presentar dos materias, practica cada una con su propio límite de tiempo y revisa tus resultados por separado.</p>
        <h2>Temario de preparación en inglés</h2>
        <p><Link href="/guias/csca-matematicas">Matemáticas</Link>. Repasa conjuntos, desigualdades, funciones, geometría, álgebra, probabilidad y estadística. Practica cómo identificar el dominio y el rango de una función a partir de su gráfica.</p>
        <p><Link href="/guias/csca-fisica">Física</Link>. Estudia mecánica, electromagnetismo, termodinámica, óptica y física moderna. Al leer un problema de movimiento, distingue entre rapidez (<em>speed</em>) y velocidad (<em>velocity</em>).</p>
        <p><Link href="/guias/csca-quimica">Química</Link>. Revisa estructura atómica, enlaces, cálculos con moles y reacciones químicas. Practica el balanceo de ecuaciones antes de calcular cuánto producto se forma.</p>
        <h2>¿Cómo empezar a prepararte?</h2>
        <p>Resuelve el <Link href={inicio}>diagnóstico gratuito del CSCA</Link> y revisa las respuestas explicadas. Si entendiste el problema pero te faltó una fórmula, vuelve al ejemplo resuelto de la guía. Si te detuvo el inglés, anota el término junto con un ejercicio donde se use.</p>
      </div>
      <Seccion titulo="Examen diagnóstico CSCA"
        texto="Identifica qué materia necesita más atención antes de armar tu plan de estudio."
        productos={diagnostico ? [{ ...diagnostico, tipoProducto: "simulador" }] : []} />
      <Seccion titulo="Guías de estudio CSCA 2027"
        texto="Estudia un ejemplo resuelto, cubre la solución e inténtalo por tu cuenta. Al terminar cada materia, pon a prueba lo aprendido con los exámenes del PDF."
        productos={guias.filter(p => p.examen === "CSCA").map(p => ({ ...p, tipoProducto: "guia" }))} />
      <Seccion titulo="Practica en inglés con el reloj en marcha"
        texto="Resuelve el primer simulador de tu materia y revisa los errores. Reserva el segundo para comprobar si puedes aplicar lo aprendido a preguntas nuevas."
        productos={examenes.filter(p => p.tipo !== "Diagnostico").map(p => ({ ...p, tipoProducto: "simulador" }))} />
      <Seccion titulo="Paquetes de simuladores CSCA"
        texto="Si ya repasaste la teoría, practica con el paquete de seis simuladores. Incluye 444 preguntas en inglés con explicaciones."
        productos={paquetes.filter(p => p.examen === "CSCA").map(p => ({ ...p, tipoProducto: "paquete" }))} />
      <div className={styles["blog-container"]}>
        <h2>¿Necesitas también el material de estudio?</h2>
        <p>La <Link href="/guias/csca">Guía Completa CSCA 2027</Link> reúne las tres materias y ya incluye los seis simuladores. Puedes estudiar cada tema, resolver las prácticas del PDF y medir tu avance en línea sin comprar el paquete por separado.</p>
      </div>
      <Footer />
    </>
  );
}
