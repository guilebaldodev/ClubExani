import { metadataPagina } from "@/app/utils/seo";
import { datosArticulo, migas } from "@/app/utils/datosEstructurados";
import JsonLd from "@/app/ui/JsonLd";
import Footer from "@/app/ui/landingPage/Footer";
import Header from "@/app/ui/landingPage/LandingHeader";
import { connectDB } from "@/app/utils/mongoose";
import Simulador from "@/models/Simulador";
import Paquete from "@/models/Paquete";
import styles from "../blog.module.css";
import Image from "next/image";
import Guia from "@/models/Guia";
import SimulatorCarousel, { type CarouselProduct } from "@/app/ui/blog/carrousel";

export const dynamic = "force-dynamic";

const seo = { title: "ACREDITA-BACH NEM 2027: Guía y Simuladores", description: "Conoce la estructura, fechas estimadas y costos del ACREDITA-BACH NEM 2027. Practica con simuladores y guías PDF.", path: "/blog/acredita-bach", image: "/og.png" };
export const metadata = metadataPagina({ ...seo, article: true });
const GENERALES = ["acredita-bach-nem-diagnostico", ...[1,2,3].flatMap(n => [1,2].map(parte => `acredita-bach-nem-simulador-${n}-parte-${parte}`))];
const AREAS = ["pensamiento-matematico", "cultura-digital", "conciencia-historica", "humanidades", "ciencias-naturales-experimentales-y-tecnologia", "lengua-y-comunicacion", "ciencias-sociales"].map(a => `acredita-bach-nem-${a}`);
const PAQUETES = ["paquete-3-simuladores-acredita-bach-nem", "paquete-10-simuladores-acredita-bach-nem"];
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
 const fields = "_id titulo slug imagen categoria precio precio_descuento";
 const [simuladores, paquetes, guias] = await Promise.all([
 Simulador.find({activo: true, slug: {$in: [...GENERALES, ...AREAS]}}).select(`${fields} totalPreguntas tiempo tipo`).lean<ProductRow[]>(),
 Paquete.find({activo: true, slug: {$in: PAQUETES}}).select(`${fields} totalPreguntas`).lean<ProductRow[]>(),
 Guia.find({activo: true, examen: "Acredita-Bach"}).select(`${fields} paginas`).lean<ProductRow[]>(),
 ]);
 const generales = ordenarProductos(simuladores, GENERALES, "simulador");
 const areas = ordenarProductos(simuladores, AREAS, "simulador");
 const paquetesOrdenados = ordenarProductos(paquetes, PAQUETES, "paquete");
 const guiasOrdenadas = [...guias].sort((a,b) => b.precio-a.precio || a.titulo.localeCompare(b.titulo,"es"));
 const materiales = ordenarProductos(guiasOrdenadas, guiasOrdenadas.map(g=>g.slug), "guia");
 return (<>
 <JsonLd data={[datosArticulo(seo.path, seo.title, seo.description, seo.image), migas(seo.path, { name: "Blog", path: "/blog" }, seo.title)]} />
      <Header />
 <div className={`${styles["blog-header"]} ${styles["blog-header4"]}`}><div className={styles["overlay"]}><div className={styles["blog-header-texts"]}>
 <h3>EXAMEN CENEVAL</h3><h1 className={styles["article-main-title"]}>ACREDITA-BACH NEM 2027: guía completa del examen</h1>
 <div className={styles.brands}><div className={styles.brand}><Image width={50} height={50} src="/layout/logo.png" alt="Simulandum"/><span>Simulandum</span></div><div className={styles.brand}><Image width={40} height={40} src="/layout/ceneval.png" alt="Ceneval"/><span>ACREDITA-BACH NEM</span></div></div>
 </div></div></div>
 <div className={styles["blog-container"]}>
 <p className={styles["article-intro"]}>El <strong>ACREDITA-BACH NEM</strong> es una evaluación del Ceneval que permite acreditar conocimientos equivalentes al bachillerato general en el marco del Acuerdo 286. Representa una alternativa para quienes desean obtener su certificado sin cursar nuevamente el bachillerato escolarizado.</p>
 <p>Desde 2026, el examen incorpora el enfoque de la Nueva Escuela Mexicana (NEM), con contenidos organizados en siete áreas temáticas. La preparación requiere tanto el repaso de conocimientos como la capacidad de interpretar información y resolver problemas.</p>
 <h2>Estructura y áreas del ACREDITA-BACH NEM</h2>
 <p>El Examen Global consta de 180 reactivos calificables y 25 piloto, distribuidos en dos sesiones durante el mismo día. Los reactivos piloto no afectan la calificación.</p>
 <div className={styles["table-wrapper"]}><table className={styles["article-table"]}><thead><tr><th>Concepto</th><th>Primera sesión</th><th>Segunda sesión</th></tr></thead><tbody><tr><td>Reactivos calificables</td><td>92</td><td>88</td></tr><tr><td>Reactivos piloto</td><td>14</td><td>11</td></tr><tr><td>Duración</td><td>4 h 30 min</td><td>4 h</td></tr><tr><td>Áreas</td><td>4</td><td>3</td></tr></tbody></table></div>
 <p>La primera sesión comprende Pensamiento Matemático, Cultura Digital, Conciencia Histórica y Humanidades. La segunda incluye Ciencias Naturales, Experimentales y Tecnología, Lengua y Comunicación, y Ciencias Sociales. Esta distribución permite organizar el estudio por bloques y dedicar más tiempo a los contenidos que requieren mayor preparación.</p>
 </div>
 {materiales.length > 0 && <section className={styles["article-wide-section"]}><div className={styles["section-heading"]}><h2>Guías de estudio ACREDITA-BACH NEM 2027</h2><p>En Simulandum encontrarás una guía general para estudiar las siete áreas del examen y guías individuales para reforzar contenidos específicos. Los materiales incluyen ejercicios de preparación y simuladores en línea asociados, de manera que puedas combinar el repaso en PDF con la práctica de preguntas tipo examen.</p></div><SimulatorCarousel simulators={materiales}/></section>}
 <div className={styles["blog-container"]}>
 <h2>Preparación para el ACREDITA-BACH NEM</h2>
 <p>Una preparación completa debe considerar las habilidades que se evalúan en cada área. En Pensamiento Matemático es importante practicar la resolución de problemas y la interpretación de datos; en Cultura Digital, el manejo de información y herramientas tecnológicas. Conciencia Histórica y Humanidades requieren comprender procesos, analizar ideas y reconocer argumentos.</p>
 <p>En Ciencias Naturales, Experimentales y Tecnología conviene repasar fenómenos físicos, químicos y biológicos. Lengua y Comunicación incluye la comprensión de textos y el uso del español y del inglés, mientras que Ciencias Sociales aborda las relaciones entre personas, instituciones y comunidades.</p>
 <p>Combina el estudio de estos contenidos con un diagnóstico inicial y ejercicios por área. Una vez que hayas reforzado tus puntos débiles, realiza simulacros de ambas sesiones para familiarizarte con la distribución de preguntas y administrar el tiempo disponible. Revisa los errores después de cada práctica para orientar tus siguientes sesiones de estudio.</p>
 </div>
 <section className={styles["article-wide-section"]}><div className={styles["section-heading"]}><h3>Diagnóstico y simuladores generales</h3></div><SimulatorCarousel simulators={generales}/></section>
 <section className={styles["article-wide-section"]}><div className={styles["section-heading"]}><h3>Simuladores por área temática</h3></div><SimulatorCarousel simulators={areas}/></section>
 {paquetesOrdenados.length > 0 && <section className={styles["article-wide-section"]}><div className={styles["section-heading"]}><h3>Paquetes de simuladores</h3><p>Los paquetes reúnen simulacros generales o una combinación de práctica general y por área.</p></div><SimulatorCarousel simulators={paquetesOrdenados}/></section>}
 <div className={styles["blog-container"]}>
 <h2>Calendario y costos del ACREDITA-BACH NEM 2027</h2>
 <p>El calendario de 2026 contempló distintos periodos de aplicación nacionales y en Ciudad de México. La siguiente tabla presenta una estimación para 2027 basada en esos periodos; no corresponde a un calendario oficial confirmado.</p>
 <div className={styles["table-wrapper"]}><table className={styles["article-table"]}><thead><tr><th>Periodo</th><th>Registro aproximado</th><th>Aplicación estimada</th></tr></thead><tbody>{[["Nacional 1","Enero-febrero","Marzo"],["CDMX 2","Febrero-marzo","Mayo"],["Nacional 3","Abril-mayo","Julio"],["CDMX 4","Junio-julio","Septiembre"],["Nacional 5","Agosto-octubre","Noviembre"]].map(([periodo,registro,examen])=><tr key={periodo}><td>{periodo}</td><td>{registro}</td><td>{examen}</td></tr>)}</tbody></table></div>
 <p>Como referencia para organizar tu presupuesto, el Examen Global tenía un costo de <strong>$3,245 MXN</strong> en 2026. Las tarifas y fechas de 2027 están pendientes de confirmación. Considera también el tiempo de preparación antes de elegir un periodo de aplicación.</p>
 <h2>Preguntas frecuentes</h2><div className={styles["faq-list"]}>
 <details><summary>¿Qué pasa si no acredito una o dos áreas?</summary><p>Según tu dictamen, puedes tener derecho a recuperar las áreas pendientes en un plazo de un año.</p></details>
 <details><summary>¿Qué pasa si no acredito tres o más áreas?</summary><p>Deberás presentar nuevamente el Examen Global si deseas continuar el proceso.</p></details>
 <details><summary>¿Necesito haber cursado el bachillerato?</summary><p>No es necesario haber cursado el bachillerato escolarizado, pero debes contar con certificado de secundaria y cumplir los requisitos de registro.</p></details>
 </div></div><Footer />
 </>);
};
export default Page;
