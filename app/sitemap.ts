import type { MetadataRoute } from "next";
import { connectDB } from "@/app/utils/mongoose";
import Simulador from "@/models/Simulador";
import Paquete from "@/models/Paquete";
import Guia from "@/models/Guia";

const SITE_URL = "https://www.simulandum.com";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connectDB();

  const [simuladores, paquetes, guias] = await Promise.all([
    Simulador.find({ activo: true })
      .select("slug updatedAt")
      .lean(),

    Paquete.find({ activo: true })
      .select("slug updatedAt simuladores")
      .populate({ path: "simuladores", model: Simulador, select: "activo" })
      .lean(),

    Guia.find({ activo: true })
      .select("slug updatedAt")
      .lean(),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/simuladores`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/guias`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/como-funciona`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/blog`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/blog/exani-iii`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/blog/csca`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/blog/exacer`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/blog/acredita-bach`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/contacto`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  const simulatorRoutes: MetadataRoute.Sitemap = simuladores
    .filter((sim) => sim.slug)
    .map((sim) => ({
      url: `${SITE_URL}/simuladores/${sim.slug}`,
      lastModified: sim.updatedAt,
      changeFrequency: "weekly",
      priority: 0.9,
    }));

  const packageRoutes: MetadataRoute.Sitemap = paquetes
    .filter((paquete) => paquete.slug && paquete.simuladores?.length > 0 && paquete.simuladores.every((sim: any) => sim?.activo === true))
    .map((paquete) => ({
      url: `${SITE_URL}/paquetes/${paquete.slug}`,
      lastModified: paquete.updatedAt,
      changeFrequency: "weekly",
      priority: 0.9,
    }));

  const guideRoutes: MetadataRoute.Sitemap = guias
    .filter((guia) => guia.slug)
    .map((guia) => ({
      url: `${SITE_URL}/guias/${guia.slug}`,
      lastModified: guia.updatedAt,
      changeFrequency: "weekly",
      priority: 0.9,
    }));

  return [
    ...staticRoutes,
    ...simulatorRoutes,
    ...packageRoutes,
    ...guideRoutes,
  ];
}