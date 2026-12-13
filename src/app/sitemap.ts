import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url;
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${base}/servicios`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/reservar`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/galería`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/nosotros`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/contacto`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/preguntas-frecuentes`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/politicas/cancelacion`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/politicas/no-show`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/politicas/pagos`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/politicas/privacidad`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/politicas/terminos`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ];

  // Phase 2: add dynamic service pages if they get individual URLs

  return staticRoutes;
}
