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

const title = "¡Estudia en China! Cómo prepararte para el CSCA 2027";
const seo = {
  title,
  description: "Prepara el CSCA 2027 en inglés con Simulandum. Prueba el diagnóstico gratuito y elige guías y simuladores de Matemáticas, Física y Química.",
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
  const paquete = paquetes.find(p => p.slug === "paquete-6-simuladores-csca");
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
          Ya encontraste una carrera que te gustaría estudiar en China. Ahora abre una pregunta de física en inglés. ¿Sabrías distinguir entre <em>speed</em> y <em>velocity</em> antes de empezar a calcular?
        </p>
        <p>Prueba con este ejercicio de Simulandum. Tómate un minuto para resolverlo antes de leer la respuesta.</p>
        <p lang="en"><strong>A student walks 60 m east and then 60 m west in 40 seconds. What is the magnitude of the average velocity?</strong></p>
        <details>
          <summary>Ver respuesta y explicación</summary>
          <p><strong>0 m/s.</strong> El estudiante vuelve al punto de partida. Su desplazamiento es cero, así que su velocidad media también lo es. Si elegiste 3 m/s, dividiste los 120 metros recorridos entre 40 segundos. Eso responde a otra pregunta, la rapidez media (<em>average speed</em>).</p>
        </details>
        <h2>¿Qué necesitas estudiar para el CSCA?</h2>
        <p>El China Scholastic Competency Assessment (CSCA) forma parte del proceso de admisión de estudiantes internacionales a programas de licenciatura en China. Revisa qué materias y qué idioma pide tu programa antes de organizar tu estudio.</p>
        <p>Si vas a presentar el examen en inglés, empieza con <Link href={inicio}>{diagnostico ? "el diagnóstico gratuito de Simulandum" : "los simuladores de Simulandum"}</Link>. Al revisar tus errores, distingue cuáles se deben al vocabulario, cuáles al procedimiento y en cuáles te faltó tiempo. Esa diferencia te ayudará a elegir qué practicar primero.</p>
        <h2>Elige tu materia y empieza por un problema</h2>
        <p><Link href="/guias/csca-matematicas">Matemáticas</Link>. ¿Te piden el dominio o el rango de una función? Practica cómo pasar de las palabras <em>domain</em> y <em>range</em> a los valores que buscas en una gráfica.</p>
        <p><Link href="/guias/csca-fisica">Física</Link>. Dibuja el recorrido del ejemplo anterior y marca la posición final. Usa el mismo método para identificar fuerzas y direcciones antes de elegir una fórmula.</p>
        <p><Link href="/guias/csca-quimica">Química</Link>. Cuando leas <em>limiting reactant</em>, empieza por balancear la ecuación. Después compara los moles disponibles con los coeficientes para identificar qué reactivo se agotará primero.</p>
      </div>
      <Seccion titulo="Guías de estudio CSCA 2027"
        texto="Estudia un ejemplo resuelto, cubre la solución e inténtalo por tu cuenta. Al terminar cada materia, pon a prueba lo aprendido con los exámenes del PDF."
        productos={guias.filter(p => p.examen === "CSCA").map(p => ({ ...p, tipoProducto: "guia" }))} />
      <Seccion titulo="Practica en inglés con el reloj en marcha"
        texto="Resuelve el primer simulador de tu materia y revisa los errores. Reserva el segundo para comprobar si puedes aplicar lo aprendido a preguntas nuevas."
        productos={examenes.filter(p => p.tipo !== "Diagnostico").map(p => ({ ...p, tipoProducto: "simulador" }))} />
      <div className={styles["blog-container"]}>
        <h2>¿Te conviene la guía completa o el paquete?</h2>
        <p>Si quieres repasar la teoría y practicar las tres materias, la <Link href="/guias/csca">Guía Completa CSCA 2027</Link> incluye los seis simuladores. Con esa compra ya tienes acceso a todos ellos.</p>
        {paquete && <p>Si ya tienes tus apuntes y quieres concentrarte en resolver preguntas, elige el <Link href={`/paquetes/${paquete.slug}`}>paquete de seis simuladores CSCA</Link>. Podrás revisar tus resultados y consultar la explicación de cada respuesta.</p>}
        <p><Link href={inicio}>{diagnostico ? "Comenzar mi diagnóstico gratuito" : "Ver los simuladores CSCA"}</Link></p>
      </div>
      <Footer />
    </>
  );
}
