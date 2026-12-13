import type { NextConfig } from "next";
import { publicOrigin } from "./src/lib/server-env";

const origin = publicOrigin();
const hosted = process.env.VERCEL_ENV === "production" || process.env.VERCEL_ENV === "preview";
if ((process.env.NEXT_PUBLIC_APP_URL && !origin) || (hosted && !origin?.startsWith("https://"))) {
  throw new Error("Configura NEXT_PUBLIC_APP_URL con el origen público del sitio.");
}

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  async headers() {
    return [{
      source: "/reservar/cita/:path*",
      headers: [
        { key: "Referrer-Policy", value: "no-referrer" },
        { key: "Cache-Control", value: "private, no-store" },
        { key: "X-Robots-Tag", value: "noindex, nofollow" },
      ],
    }];
  },
};

export default nextConfig;
