import { metadataPagina } from "../utils/seo";
import Header from "../ui/landingPage/LandingHeader";
import Image from "next/image";
import Link from "next/link";
import styles from "./blog_section.module.css";
import Footer from "../ui/landingPage/Footer";

const blogPosts = [
  {
    id: "exani-iii",
    category: "EXANI-III",
    title: "EXANI-III 2027: guía completa para aspirantes a posgrado",
    description:
      "Conoce la estructura del EXANI-III 2027, las áreas que evalúa, las fechas de aplicación y cómo prepararte para ingresar a un posgrado.",
    image: "/landing/bg.jpg",
    link: "/blog/exani-iii",
  },
  {
    id: "acredita-bach",
    category: "ACREDITA-BACH NEM",
    title: "ACREDITA-BACH NEM 2027: guía completa del examen",
    description:
      "Conoce la estructura del examen, las siete áreas temáticas, las fechas de aplicación, los costos y los materiales de estudio disponibles.",
    image: "/landing/bg3.jpg",
    link: "/blog/acredita-bach",
  },
  {
    id: "exacer",
    category: "COLBACH EXACER",
    title: "EXACER 2027 del Colegio de Bachilleres",
    description: "Conoce las siete evaluaciones, elige una capacitación y organiza tu estudio con guías, un diagnóstico gratuito y simuladores por área.",
    image: "/landing/bg2.webp",
    link: "/blog/exacer",
  },
  {
    id: "csca",
    category: "CSCA",
    title: "CSCA 2027: guía completa del examen",
    description: "Conoce las materias del CSCA, los idiomas disponibles, las fechas de aplicación, los costos y cómo prepararte para ingresar a una universidad en China.",
    image: "/landing/csca-blog.jpg",
    link: "/blog/csca",
  },
];

const Blog = () => {
  return (
    <>
      <Header />

      <div className={styles["blog-page-container"]}>
        <div className={styles["blog-page-titles"]}>
          <h1>Blog</h1>
          <p>
            Encuentra guías sobre exámenes de ingreso y acreditación,
            información sobre convocatorias, materiales de estudio y
            estrategias para mejorar tu preparación.
          </p>
        </div>

        <div className={styles["blog-grid"]}>
          {blogPosts.map((post) => (
            <article key={post.id} className={styles["blog-card"]}>
              <div className={styles["blog-card-image"]}>
                <Image
                  src={post.image}
                  alt={post.title}
                  fill
                  className={styles["blog-image"]}
                />
              </div>

              <div className={styles["blog-card-content"]}>
                <span className={styles["blog-category"]}>
                  {post.category}
                </span>

                <h3>{post.title}</h3>
                <p>{post.description}</p>

                <Link
                  href={post.link}
                  className={styles["blog-read-more"]}
                >
                  Leer artículo →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>

      <Footer />
    </>
  );
};

export default Blog;
export const metadata = metadataPagina({ title: "Blog de preparación para exámenes", description: "Información sobre EXANI-III, ACREDITA-BACH NEM, EXACER COLBACH y CSCA: estructura, convocatorias y estrategias de estudio.", path: "/blog" });
