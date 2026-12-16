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

import Link from "next/link";
import { EXACER_GENERALES, EXACER_AREAS, EXACER_PAQUETES } from "@/consts/catalogoOrden";

export const dynamic = "force-dynamic";

const title = "EXACER 2027 del Colegio de Bachilleres";
const seo = { title: "EXACER 2027 del Colegio de Bachilleres | Guías y simuladores", description: "Prepara las seis áreas comunes del EXACER y tu capacitación. Consulta la estructura, practica con el diagnóstico gratuito y compara guías y paquetes.", path: "/blog/exacer", image: "/landing/bg2.webp" };
export const metadata = metadataPagina({ ...seo, article: true });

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

const bloques = [
  ["Matemáticas", 40, 60, "Calcula un descuento y comprueba sobre qué precio se aplica."],
  ["Humanidades", 40, 40, "Distingue la conclusión de un argumento de las razones que la sostienen."],
  ["Ciencias Experimentales", 60, 60, "Identifica qué variable cambia en un experimento y cuál se mide."],
  ["Comunicación", 32, 40, "Localiza la idea central de un texto y contrástala con una inferencia."],
  ["Ciencias Sociales", 40, 40, "Relaciona un proceso histórico con sus causas y consecuencias."],
  ["Introducción al Trabajo", 20, 20, "Distingue las funciones de los departamentos de una empresa."],
] as const;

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

async function catalogo() {
  const fields = "_id titulo slug imagen categoria precio precio_descuento totalPreguntas";
  const filtro = { examen: "EXACER", activo: true };
  try {
    await connectDB();
    const resultados = await Promise.allSettled([
      Simulador.find(filtro).select(fields + " tiempo tipo").lean<ProductRow[]>(),
      Guia.find(filtro).select(fields + " paginas").lean<ProductRow[]>(),
      Paquete.find(filtro).select(fields).lean<ProductRow[]>(),
    ]);
    return resultados.map((r, i) => {
      if (r.status === "fulfilled") return r.value;
      console.error("EXACER: consulta fallida", ["simuladores", "guías", "paquetes"][i]);
      return [];
    });
  } catch {
    console.error("EXACER: catálogo no disponible");
    return [[], [], []];
  }
}

export default async function Page() {
  const [sims, guias, paquetes] = await catalogo();
  return (
    <>
      <JsonLd data={[datosArticulo(seo.path, seo.title, seo.description, seo.image), migas(seo.path, { name: "Blog", path: "/blog" }, seo.title)]} />
      <Header />
      <div className={`${styles["blog-header"]} ${styles["blog-header2"]}`}>
        <div className={styles.overlay}>
          <div className={styles["blog-header-texts"]}>
            <h3>CERTIFICACIÓN DEL BACHILLERATO</h3>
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
          ¿Por dónde empezar si quieres acreditar la preparatoria con el EXACER? En Simulandum puedes hacer un <Link href="/simuladores/exacer-diagnostico">diagnóstico gratuito de 25 preguntas</Link>. En 35 minutos tendrás una primera referencia para decidir qué temas repasar.
        </p>
        <h2>¿Qué es el EXACER?</h2>
        <p>
          La <strong>Certificación por Evaluaciones Parciales</strong> del Colegio de Bachilleres permite acreditar el bachillerato mediante siete evaluaciones. Seis son comunes y la séptima corresponde a la capacitación que elijas.
        </p>
        <h2>Cómo preparar tu primera sesión en Simulandum</h2>
        <p>
          Elige una pregunta del diagnóstico que te haya costado trabajo. Busca el tema en la <Link href="/guias/exacer">guía de Áreas Comunes</Link>, revisa el ejemplo resuelto y vuelve a intentarlo sin mirar la explicación. Después, abre los <Link href="/simuladores?examen=EXACER">simuladores de EXACER</Link> y practica con preguntas nuevas de esa materia.
        </p>
        <h2>¿Qué estudiar para las seis áreas comunes?</h2>
        <p>
          En Simulandum, cada simulador general reúne <strong>232 reactivos en 260 minutos</strong>. Esta es la distribución de la práctica. La capacitación se estudia aparte.
        </p>
        <div className={styles["table-wrapper"]}>
          <table className={styles["article-table"]}>
            <thead><tr><th>Área</th><th>Reactivos</th><th>Minutos</th><th>Ejercicio de repaso</th></tr></thead>
            <tbody>
              {bloques.map(([area, cantidad, minutos, ejemplo]) => (
                <tr key={area}><td>{area}</td><td>{cantidad}</td><td>{minutos}</td><td>{ejemplo}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          <strong>Introducción al Trabajo</strong> forma parte de las seis áreas comunes. Si eliges Turismo, por ejemplo, prepara tanto Introducción al Trabajo como Turismo.
        </p>
        <h2>Cómo elegir la capacitación</h2>
        <p>
          Si has trabajado con expedientes de personal o procesos de contratación, revisa Recursos Humanos. Si manejas hojas de cálculo y archivos digitales, prueba Informática. Si conoces los servicios de hospedaje o la planeación de recorridos, explora Turismo. En las <Link href="/guias?examen=EXACER">guías de Simulandum</Link> puedes revisar los temas y practicar con respuestas comentadas.
        </p>
      </div>

      <Seccion titulo="Guías de estudio EXACER 2027"
        texto="La guía de Áreas Comunes incluye un repaso y una práctica con respuestas comentadas por cada área. Si ya sabes dónde necesitas apoyo, elige la guía de esa materia o de tu capacitación."
        productos={ordenarProductos(guias, ["exacer", ...EXACER_AREAS], "guia")} />
      <Seccion titulo="Diagnóstico gratuito y simuladores generales"
        texto="Empieza con 25 preguntas en 35 minutos. Después del repaso, resuelve el primer simulador general y guarda el segundo para medir tu avance con otras preguntas."
        productos={ordenarProductos(sims, EXACER_GENERALES, "simulador")} />
      <div className={styles["blog-container"]}>
        <h2>Cómo decidir qué área repasar primero</h2>
        <p>
          Imagina que consigues 24 aciertos en Matemáticas y 24 en Comunicación. En Matemáticas respondiste bien 24 de 40 preguntas, un 60 %. En Comunicación acertaste 24 de 32, un 75 %. Aunque el número de aciertos es idéntico, te conviene dedicar la siguiente sesión a Matemáticas.
        </p>
        <p>
          Vuelve a resolver las preguntas que fallaste y aquellas que acertaste con dudas. Si elegiste mal el procedimiento, busca un ejemplo resuelto. Si el problema fue el tiempo, repite un bloque corto con cronómetro. Anota qué cambió antes de intentar el segundo simulador.
        </p>
      </div>
      <Seccion titulo="Simuladores por área"
        texto="Practica con 60 preguntas de una sola materia. Puedes empezar por las áreas con menor porcentaje de aciertos y revisar las explicaciones antes de repetir la práctica."
        productos={ordenarProductos(sims, EXACER_AREAS.slice(0, 6), "simulador")} />
      <Seccion titulo="Capacitaciones para el trabajo"
        texto="Elige el simulador que corresponda a la capacitación de tu registro. Reserva una sesión para este bloque, incluso si ya completaste los dos generales."
        productos={ordenarProductos(sims, EXACER_AREAS.slice(6), "simulador")} />
      <Seccion titulo="¿Qué paquete EXACER te conviene?"
        texto="El paquete por Áreas reúne seis simuladores con 360 preguntas. El Integral añade los dos generales y suma 824 preguntas. En ambos casos, la capacitación se prepara por separado."
        productos={ordenarProductos(paquetes, EXACER_PAQUETES, "paquete")} />
      <div className={styles["blog-container"]}>
        <p><Link href="/simuladores/exacer-diagnostico">Comenzar el diagnóstico gratuito de EXACER</Link></p>
        <p><Link href="/guias?examen=EXACER">Ver las guías de EXACER</Link></p>
      </div>
      <Footer />
    </>
  );
}
