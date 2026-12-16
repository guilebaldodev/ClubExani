import type { MetadataRoute } from "next";

const SITE_URL = "https://www.simulandum.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/api/simuladores/publicos", "/api/paquetes/publicos", "/api/guias/publicas"],
        disallow: ["/plataforma", "/panel-de-control", "/admin", "/api"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
