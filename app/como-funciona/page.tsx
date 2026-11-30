import type { Metadata } from "next";
import Header from "../ui/landingPage/LandingHeader";
import Footer from "../ui/landingPage/Footer";
import Link from "next/link";
import {
  ClipboardCheck,
  BookOpen,
  Gift,
} from "lucide-react";

import style from "./como-funciona.module.css";

export const metadata: Metadata = {
  title: "Cómo funciona Simulandum",
  description:
    "Prepárate para tu examen con simuladores, guías de estudio y diagnósticos gratuitos.",
  alternates: {
    canonical: "https://www.simulandum.com/como-funciona",
  },
  openGraph: {
    title: "Cómo funciona Simulandum",
    description:
      "Estudia a tu ritmo con simuladores y guías de estudio.",
    url: "https://www.simulandum.com/como-funciona",
    images: ["/og.png"],
  },
};

const steps = [
  {
    title: "Elige tu material",
    description:
      "Encuentra los simuladores y guías de estudio disponibles para tu examen.",
  },
  {
    title: "Realiza tu compra",
    description:
      "Adquiere directamente el material que necesitas de forma segura.",
  },
  {
    title: "Comienza a estudiar",
    description:
      "Accede a los materiales que compraste desde tu cuenta y prepárate a tu ritmo.",
  },
];

const ComoFunciona = () => {
  return (
    <>
      <Header />

      <main className={style["how-page"]}>

        {/* TÍTULO */}

        <section className={style["how-titles"]}>
          <h1>Cómo funciona</h1>

          <p>
            Prepárate para tu examen con simuladores
            y guías de estudio.
          </p>
        </section>

        {/* PASOS */}

        <section className={style["steps-section"]}>
          {steps.map((step, index) => (
            <article
              key={step.title}
              className={style["step-card"]}
            >
              <span className={style["step-number"]}>
                {index + 1}
              </span>

              <h2>{step.title}</h2>

              <p>{step.description}</p>
            </article>
          ))}
        </section>

        {/* MATERIALES */}

        <section className={style["materials-section"]}>
          <article className={style["material-card"]}>
            <ClipboardCheck size={32} />

            <h2>Simuladores</h2>

            <p>
              Practica, evalúa tus conocimientos
              y consulta tus resultados.
            </p>
          </article>

          <article className={style["material-card"]}>
            <BookOpen size={32} />

            <h2>Guías de estudio</h2>

            <p>
              Prepárate con materiales en formato PDF que
              incluyen simuladores en línea para reforzar
              tus conocimientos.
            </p>
          </article>
        </section>

        {/* DIAGNÓSTICOS GRATUITOS */}

        <section className={style["free-panel"]}>
          <div className={style["free-icon"]}>
            <Gift size={36} />
          </div>

          <div>
            <h2>También puedes empezar gratis</h2>

            <p>
              Realiza un diagnóstico gratuito sin
              necesidad de registrarte.
            </p>
          </div>
        </section>

        {/* BOTONES */}

        <section className={style["main-cta"]}>
          <Link
            href="/simuladores"
            className={style["primary-button"]}
          >
            Ver simuladores
          </Link>

          <Link
            href="/guias"
            className={style["secondary-button"]}
          >
            Ver guías de estudio
          </Link>
        </section>

      </main>

      <Footer />
    </>
  );
};

export default ComoFunciona;