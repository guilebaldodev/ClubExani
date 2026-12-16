"use client";
import Header from "../ui/landingPage/LandingHeader";
import Footer from "../ui/landingPage/Footer";
import styles from "./simuladores.module.css";

export default function ErrorCatalogo({ reset }: { reset: () => void }) {
  return <><Header /><main className={styles["estado"]} role="alert">
    <h1>No se pudo cargar el catálogo</h1>
    <p>Intenta nuevamente en unos momentos.</p>
    <button type="button" onClick={reset}>Reintentar</button>
  </main><Footer /></>;
}
