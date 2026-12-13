import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/site-origin";

export default async function robots(): Promise<MetadataRoute.Robots> {
  if (process.env.VERCEL_ENV === "preview") return { rules: { userAgent: "*", disallow: "/" } };
  const origin = await siteOrigin();
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/cuenta", "/auth", "/api/", "/reservar/cita/"],
      },
    ],
    ...(origin ? { sitemap: new URL("/sitemap.xml", origin).href } : {}),
  };
}
