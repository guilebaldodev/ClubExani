import { SITE_URL, urlPublica } from "./seo";

const organization = { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "Simulandum", url: SITE_URL, logo: urlPublica("/layout/logo.png") };

export const datosSitio = [
  { "@context": "https://schema.org", ...organization },
  { "@context": "https://schema.org", "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: "Simulandum", url: SITE_URL, inLanguage: "es-MX", publisher: { "@id": organization["@id"] } },
];

export function migas(path: string, parent: { name: string; path: string }, title: string) {
  return { "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: urlPublica("/") },
      { "@type": "ListItem", position: 2, name: parent.name, item: urlPublica(parent.path) },
      { "@type": "ListItem", position: 3, name: title, item: urlPublica(path) },
    ] };
}

export function datosProducto(producto: { titulo: string; imagen: string; precio: number; precio_descuento?: number | null }, path: string, description: string, gratuito = false) {
  const price = gratuito ? 0 : typeof producto.precio_descuento === "number" && producto.precio_descuento >= 0 && producto.precio_descuento < producto.precio
    ? producto.precio_descuento : producto.precio;
  return { "@context": "https://schema.org", "@type": "Product", name: producto.titulo, description,
    url: urlPublica(path), image: urlPublica(producto.imagen || "/og.png"), brand: { "@type": "Brand", name: "Simulandum" },
    ...(Number.isFinite(price) && price >= 0 ? { offers: { "@type": "Offer", url: urlPublica(path), price, priceCurrency: "MXN", availability: "https://schema.org/InStock", seller: { "@id": organization["@id"] } } } : {}) };
}

export function datosArticulo(path: string, title: string, description: string, image: string) {
  return { "@context": "https://schema.org", "@type": "Article", headline: title, description,
    mainEntityOfPage: urlPublica(path), image: urlPublica(image), inLanguage: "es-MX", publisher: organization };
}

export function listaProductos(items: { titulo: string; path: string }[]) {
  return { "@context": "https://schema.org", "@type": "ItemList",
    itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.titulo, url: urlPublica(item.path) })) };
}
