"use client";
import Image from "next/image";
import styles from "./LandingPage.module.css";
import Footer from "./ui/landingPage/Footer";
import Header from "./ui/landingPage/LandingHeader";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { generalesPrimero, ordenarExamenes } from "./utils/ordenCatalogo";

import { EXACER_GENERALES, EXACER_AREAS, EXACER_PAQUETES } from "@/consts/catalogoOrden";

type Producto = { _id: string; totalPreguntas?: number; slug?: string; titulo: string; imagen: string; precio: number; precio_descuento?: number | null; tipo?: string; examen: string };
const destacados = ["paquete-3-simuladores-exani-iii", "paquete-7-simuladores-exani-iii", "paquete-3-simuladores-acredita-bach-nem", "paquete-10-simuladores-acredita-bach-nem", ...EXACER_PAQUETES];

function Productos({ items, ruta, pista }: { items: Producto[]; ruta: string; pista?: React.Ref<HTMLDivElement> }) {
  return <div ref={pista} className={pista ? styles.pista : `${styles["product-grid"]} ${ruta === "paquetes" ? styles["package-grid"] : ""}`}>{items.map(p => {
    const descuento = typeof p.precio_descuento === "number" && p.precio_descuento >= 0 && p.precio_descuento < p.precio;
    return <Link key={p._id} href={`/${ruta}/${p.slug || p._id}`} className={`${styles["product-card"]} ${ruta === "guias" ? styles["guide-card"] : styles["sim-card"]}`}>
      {descuento && (
        <span className={styles.descuento}>
          -{Math.round((1 - p.precio_descuento! / p.precio) * 100)}%
        </span>
      )}
      <img src={p.imagen} alt={p.titulo} loading="lazy" />
      <div className={styles["product-info"]}><h3>{p.titulo}</h3><div className={styles["product-price"]}>{descuento && <del>${p.precio}</del>} <strong>${descuento ? p.precio_descuento : p.precio}</strong> <small>MXN</small></div><span className={styles["product-button"]}>Ver detalles</span></div>
    </Link>;
  })}</div>;
}

function Carrusel({ items, ruta, examen }: { items: Producto[]; ruta: string; examen: string }) {
  const pista = useRef<HTMLDivElement>(null);
  const [inicio, setInicio] = useState(true);
  const [fin, setFin] = useState(true);
  const etiqueta = ruta === "paquetes" ? "Paquetes de simuladores" : (ruta === "guias" ? "Guías de " : "Simuladores de ") + examen;

  useEffect(() => {
    const fila = pista.current;
    if (!fila) return;
    const actualizar = () => {
      setInicio(fila.scrollLeft <= 1);
      setFin(fila.scrollLeft + fila.clientWidth >= fila.scrollWidth - 1);
    };
    const observer = new ResizeObserver(actualizar);
    observer.observe(fila);
    if (fila.firstElementChild) observer.observe(fila.firstElementChild);
    fila.addEventListener("scroll", actualizar);
    actualizar();
    return () => {
      observer.disconnect();
      fila.removeEventListener("scroll", actualizar);
    };
  }, [items.length]);

  function mover(sentido: number) {
    const fila = pista.current;
    const tarjeta = fila?.firstElementChild;
    if (!fila || !tarjeta) return;
    const paso = tarjeta.getBoundingClientRect().width + parseFloat(getComputedStyle(fila).columnGap);
    fila.scrollBy({ left: sentido * paso });
  }

  return (
    <div className={styles.carrusel} role="group" aria-label={etiqueta}>
      <button type="button" className={styles.anterior} disabled={inicio}
        aria-label={etiqueta + ", anterior"} onClick={() => mover(-1)}>‹</button>
      <Productos items={items} ruta={ruta} pista={pista} />
      <button type="button" className={styles.siguiente} disabled={fin}
        aria-label={etiqueta + ", siguiente"} onClick={() => mover(1)}>›</button>
    </div>
  );
}

function Carruseles({ items, ruta }: { items: Producto[]; ruta: string }) {
  const examenes = Array.from(new Set(items.map(p => p.examen))).sort(ordenarExamenes);
  return examenes.map(examen => (
    <Carrusel key={examen} examen={examen} ruta={ruta}
      items={items.filter(p => p.examen === examen)} />
  ));
}

const LandingPage = () => {
  const [guias, setGuias] = useState<Producto[]>([]);
  const [simuladores, setSimuladores] = useState<Producto[]>([]);
  const [paquetes, setPaquetes] = useState<Producto[]>([]);
  useEffect(() => {
    let activo = true;
    const cargar = async (url: string, key: string, setter: (items: Producto[]) => void) => {
      try {
        const res = await fetch(url, { cache: "no-store" });
        if (!res.ok) return;
        const json = await res.json();
        const items = Array.isArray(json) ? json : json[key];
        if (activo && Array.isArray(items)) setter(items);
      } catch (error) { console.error("Error al cargar catálogo", error); }
    };
    void cargar("/api/guias/publicas", "guias", setGuias);
    void cargar("/api/simuladores/publicos", "simuladores", setSimuladores);
    void cargar("/api/paquetes/publicos", "paquetes", setPaquetes);
    return () => { activo = false; };
  }, []);
  const ordenSimuladores = [
    ...EXACER_GENERALES, ...EXACER_AREAS,
    "simulador-exani-iii-1", "simulador-exani-iii-2",
    "exani-iii-metodologia-de-la-investigacion", "exani-iii-comprension-lectora", "exani-iii-redaccion-indirecta",
    "acredita-bach-nem-simulador-1-parte-1", "acredita-bach-nem-simulador-1-parte-2",
    "acredita-bach-nem-pensamiento-matematico", "acredita-bach-nem-cultura-digital", "acredita-bach-nem-conciencia-historica",
  ];
  const ordenar = (items: Producto[], slugs: string[]) => slugs.flatMap(slug => items.filter(p => p.slug === slug));
  const posicion = (p: Producto) => {
    const indice = ordenSimuladores.indexOf(p.slug ?? "");
    return indice < 0 ? ordenSimuladores.length : indice;
  };
  const simsDestacados = simuladores
    .filter(p => !p.slug?.endsWith("-diagnostico") && !/^diagn[oó]stico$/i.test(p.tipo ?? ""))
    .sort((a, b) => posicion(a) - posicion(b));
  const simsExacer = simuladores.filter(p => p.examen === "EXACER");
  const guiasDestacadas = [...guias].reverse().sort(generalesPrimero);
  const paquetesDestacados = ordenar(paquetes, destacados);
  return (
    <>
      <Header></Header>
      <div className={styles["landing-page"]}>
        <div className={styles["content-container"]}>
          <section className={styles["landing-hero"]}>
            <div className={styles["landing-hero-texts"]}>
              <h3>Simula, aprende y avanza.</h3>
              <h1>Prepárate para tu examen
                <span className={styles["exam-rotation"]}><span>EXANI-III</span><span>ACREDITA-BACH NEM</span><span>EXACER</span></span>
              </h1>
              <p>Estudia con guías por área, practica con simuladores en línea y descubre qué temas necesitas reforzar.</p>
              <div className={styles["landing-hero-buttons"]}>
                <Link href="/guias" className={styles.primary}>Ver guías</Link>
                <Link href="/simuladores" className={styles.secondary}>Ver simuladores</Link>
              </div>
            </div>
          </section>
          <div className={styles["landing-numbers"]}>
            <span>Sin mensualidades</span><span>Acceso inmediato al confirmar tu pago</span><span>Diagnósticos gratuitos</span>
          </div>

          <div className={styles["landing-options-container"]}>
            <h2>Selecciona el examen que necesitas</h2>

            <div className={styles["examen-options"]}>
              <div className={styles["examen-option"]}>
                <div className={styles["examen-img"]}>
                  <Image
                    src="/landing/exani-iii.png"
                    alt="EXANI III"
                    width={300}
                    height={180}
                    style={{
                      width: "100%",
                      height: "auto",
                      objectFit: "cover",
                    }}
                  />
                </div>

                <div className={styles["examen-info"]}>
                  <div>
                    <h3>EXANI III</h3>
                    <p>
                      Examen utilizado para el ingreso a maestrías,
                      especialidades y doctorados en México
                    </p>
                  </div>

                  <div>
                    <div className={styles["examen-meta"]}>
                      <span>7 simuladores</span> | <span>560 reactivos</span>
                    </div>
                    <div className={styles["exam-actions"]}><Link href="/guias?examen=EXANI%20III" className={`${styles["examen-boton"]} ${styles["guide-button"]}`}>Ver guías</Link>
                    <Link
                      href="/simuladores?examen=EXANI%20III"
                      className={styles["examen-boton"]}
                    >
                      Ver simuladores
                    </Link></div>
                  </div>
                </div>
              </div>

              <div className={styles["examen-option"]}>
                <div className={styles["examen-img"]}>
                  <Image
                    src="/landing/acredita.png"
                    alt="Acredita-Bach"
                    width={300}
                    height={180}
                    style={{
                      width: "100%",
                      height: "auto",
                      objectFit: "cover",
                    }}
                  />
                </div>

                <div className={styles["examen-info"]}>
                  <div>
                    <h3>ACREDITA-BACH</h3>
                    <p>
                      Examen que permite acreditar el nivel medio superior
                      (preparatoria) en una sola evaluación.
                    </p>
                  </div>

                  <div>
                    <div className={styles["examen-meta"]}>
                      <span>10 simuladores</span> | <span>890 reactivos</span>
                    </div>
                    <div className={styles["exam-actions"]}><Link href="/guias?examen=Acredita-Bach" className={`${styles["examen-boton"]} ${styles["guide-button"]}`}>Ver guías</Link>
                    <Link
                      href="/simuladores?examen=Acredita-Bach"
                      className={`${styles["examen-boton"]}`}
                    >
                      Ver simuladores
                    </Link></div>
                  </div>
                </div>
              </div>

              {[
                { nombre: "EXACER", imagen: "/landing/exacer.webp", descripcion: "El Colegio de Bachilleres te permite acreditar la preparatoria mediante siete evaluaciones parciales." },
                { nombre: "CSCA", imagen: "/landing/csca.png", descripcion: "Preparación para el examen de ingreso a licenciaturas en China dirigido a estudiantes internacionales." },
              ].map(examen => (
                <div key={examen.nombre} className={styles["examen-option"]}>
                  <div className={styles["examen-img"]}>
                    <Image
                      src={examen.imagen}
                      alt={examen.nombre}
                      width={300}
                      height={180}
                      style={{ width: "100%", height: "auto", objectFit: "cover" }}
                    />
                  </div>
                  <div className={styles["examen-info"]}>
                    <div><h3>{examen.nombre}</h3><p>{examen.descripcion}</p></div>
                    {examen.nombre === "EXACER" ? (
                      <div>
                        {simsExacer.length > 0 && (
                          <div className={styles["examen-meta"]}>
                            <span>{simsExacer.length} simuladores</span> | <span>{simsExacer.reduce((sum, p) => sum + (p.totalPreguntas ?? 0), 0)} reactivos</span>
                          </div>
                        )}
                        <div className={styles["exam-actions"]}>
                          <Link href="/guias?examen=EXACER" className={`${styles["examen-boton"]} ${styles["guide-button"]}`}>Ver guías</Link>
                          <Link href="/simuladores?examen=EXACER" className={styles["examen-boton"]}>Ver simuladores</Link>
                        </div>
                      </div>
                    ) : (<div><span className={`${styles["examen-boton"]} ${styles["grey"]} ${styles["future-label"]}`}>Próximamente</span></div>)}
                  </div>
                </div>
              ))}

            </div>
          </div>

          <section className={styles["catalog-section"]}>
            <div className={styles["section-heading"]}><h2>Guías de estudio</h2><Link href="/guias">Ver todas →</Link></div>
            <Carruseles items={guiasDestacadas} ruta="guias" />
          </section>
          <section className={styles["diagnostic-strip"]}>
            <div><h2>Comienza con un diagnóstico gratuito</h2><p>Evalúa tus conocimientos sin registrarte.</p></div>
            <div className={styles["diagnostic-links"]}><Link href="/simuladores/acredita-bach-nem-diagnostico">ACREDITA-BACH NEM</Link><Link href="/simuladores/exani-iii-diagnostico">EXANI-III</Link><Link href="/simuladores/exacer-diagnostico">EXACER</Link></div>
          </section>
          <section className={styles["catalog-section"]}>
            <div className={styles["section-heading"]}><h2>Simuladores en línea</h2><Link href="/simuladores">Ver todos →</Link></div>
            <Carruseles items={simsDestacados} ruta="simuladores" />
          </section>
          {paquetesDestacados.length > 0 && <section className={styles["catalog-section"]}>
            <div className={styles["section-heading"]}><h2>Paquetes de simuladores</h2><Link href="/simuladores">Ver catálogo →</Link></div>
            <Carrusel examen="Todos" items={paquetesDestacados} ruta="paquetes" />
          </section>}


          <div className={styles["landing-sections-container"]}>
            <div className={styles["landing-sections-title"]}>
              <h2>
                ¿Por qué elegir{" "}
                <span className={styles["primary-color"]}>Simu</span>
                landum para prepararte para tus exámenes?
              </h2>
            </div>

            {/* Sección 1 – Evita sorpresas */}
            <div className={styles["landing-section"]}>
              <div className={styles["landing-section-img"]}>
                <Image
                  src={"/landing/containers/6.png"}
                  width={400}
                  height={400}
                  alt="Simulandum simuladores"
                  style={{ width: "100%", height: "auto" }}
                />
              </div>

              <div className={styles["landing-section-texts"]}>
                <h4>Evita sorpresas en el examen real</h4>
                <h3>Practica antes, aprueba con confianza</h3>
                <p>
                  Muchos estudiantes fallan no por falta de conocimientos, sino
                  por no saber a qué se enfrentan. Con Simulandum puedes
                  prepararte con simuladores que replican el formato real del
                  examen. Así, cuando llegue el día, nada te tomará por
                  sorpresa.
                </p>
                <Link href={"/simuladores"}>Ver simuladores</Link>
              </div>
            </div>

            {/* Sección 2 – Flexibilidad y control */}
            <div className={styles["landing-blue"]}>
              <div className={styles["landing-section"]}>
                <div className={styles["landing-section-texts"]}>
                  <h4>Conoce tu desempeño</h4>
                  <h3>
                    Obtén reportes detallados de cada simulador que resuelvas
                  </h3>
                  <p>
                    En Simulandum cada examen que completes genera un reporte
                    claro y preciso. Podrás ver tu puntaje total, aciertos
                    obtenidos y un desglose de cada respuesta marcada. Así
                    identificas tus fortalezas y áreas de mejora.
                  </p>

                  <Link href={"/simuladores"}>Explorar simuladores</Link>
                </div>

                <div className={styles["landing-section-img"]}>
                  <Image
                    src="/landing/containers/tablet.png"
                    width={400}
                    height={400}
                    alt="Simuladores flexibles"
                    style={{ width: "100%", height: "auto" }}
                  />
                </div>
              </div>
            </div>

            {/* <div className={styles['landing-section']}>
            <div className={styles['landing-section-texts']}>
              <h4>Tu progreso</h4>
              <h3>Herramientas de seguimiento avanzadas</h3>
              <p>
                Nuestro sistema de seguimiento mide tu progreso en tiempo real, brindándote informes detallados sobre tus avances y recomendaciones personalizadas para que sepas exactamente en qué temas debes mejorar.
              </p>
              <button>Ir a plataforma</button>
            </div>

            <div className={styles['landing-section-img']}>
            <Image src={'/landing/hero.png'} width={400} height={400} alt='hero image' style={{width:"100%",height:"auto"}}></Image>



            </div>
          </div> */}
          </div>

          <div className={styles["testimonials-container"]}>
            <h2>Historias de éxito de nuestros estudiantes</h2>
            <div className={styles["testimonials"]}>
              <div className={styles["testimonial-item"]}>
                <div className={styles["testimonial-img"]}>
                  <Image
                    src="/landing/person/female.gif"
                    alt="Laura"
                    width={80}
                    height={80}
                  />
                </div>

<div className={styles["testimonial-texts"]}>
  <div className={styles["testimonial-title"]}>
    <h4>Laura Mendoza</h4>
    <p>ACREDITA-BACH NEM</p>
  </div>
  <p className={styles["testimonial-pb"]}>
    <q>
      Gracias a Simulandum, pude prepararme para el examen
      ACREDITA-BACH, reforzar mis conocimientos y sentirme
      más segura al presentar mi evaluación.
    </q>
  </p>
</div>

              </div>

              <div className={styles["testimonial-item"]}>
                <div className={styles["testimonial-img"]}>
                  <Image
                    src="/landing/person/female.gif"
                    alt="Alexandra Olea"
                    width={80}
                    height={80}
                  />
                </div>
                <div className={styles["testimonial-texts"]}>
                  <div className={styles["testimonial-title"]}>
                    <h4>Alexandra Olea</h4>
                    <p>EXANI III</p>
                  </div>
                  <p className={styles["testimonial-pb"]}>
                    <q>
                      Usé Simulandum desde las etapas iniciales de preparación y
                      logré entrar a un posgrado en Tecnologías de la
                      Información.
                    </q>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer></Footer>
    </>
  );
};

export default LandingPage;
