import type { Metadata } from "next";

export const SITE_URL = "https://www.simulandum.com";
export const DEFAULT_IMAGE = "/og.png";
export const SITE_DESCRIPTION = "Prepárate para EXANI-III, ACREDITA-BACH NEM y EXACER COLBACH con simuladores en línea, guías de estudio y diagnósticos gratuitos.";

export function urlPublica(path: string) {
  return new URL(path, SITE_URL).href;
}

export function metadataPagina({ title, description, path, image = DEFAULT_IMAGE, article = false }: {
  title: string; description: string; path: string; image?: string; article?: boolean;
}): Metadata {
  const url = urlPublica(path);
  const portada = urlPublica(image || DEFAULT_IMAGE);
  return {
    title, description, alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "Simulandum", locale: "es_MX", type: article ? "article" : "website", images: [portada] },
    twitter: { card: "summary_large_image", title, description, images: [portada] },
  };
}

// El título es siempre específico, incluso si el texto editorial se repite.
export function descripcionProducto(titulo: string, detalle: string, fallback: string) {
  const texto = (detalle || "").replace(/<[^>]*>/g, " ")
    .replace(/&(?:nbsp|#160);/gi, " ").replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, " ").trim();
  const base = `${titulo}. ${texto || fallback}`;
  const limite = 160;
  if (base.length <= limite) return base;
  const recorte = base.slice(0, limite - 1);
  const espacio = recorte.lastIndexOf(" ");
  return (espacio > 100 ? recorte.slice(0, espacio) : recorte) + "…";
}
