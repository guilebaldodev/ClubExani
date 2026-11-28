import type { Metadata } from "next";
import GuiasClient from "./GuiasClient";

export const metadata: Metadata = {
  title: "Guías de estudio | Simulandum",
  description:
    "Explora nuestras guías de estudio en PDF para ACREDITA-BACH, EXANI III, EGEL y más.",
  alternates: {
    canonical: "https://www.simulandum.com/guias",
  },
  openGraph: {
    title: "Guías de estudio | Simulandum",
    description:
      "Encuentra la guía de estudio ideal para tu examen y comienza a prepararte con Simulandum.",
    url: "https://www.simulandum.com/guias",
    images: ["/og.png"],
  },
};

export default function Page() {
  return <GuiasClient />;
}