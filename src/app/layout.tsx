import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { siteConfig } from "@/config/site";
import { AppProviders } from "@/providers";
import { siteOrigin } from "@/lib/site-origin";
import "./globals.css";

const bodyFont = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const displayFont = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  display: "swap",
  weight: ["500", "600", "700"],
});

export async function generateMetadata(): Promise<Metadata> {
  const origin = await siteOrigin();
  const index = process.env.VERCEL_ENV !== "preview";
  return {
    ...(origin ? { metadataBase: new URL(origin) } : {}),
    title: {
      default: siteConfig.name,
      template: `%s | ${siteConfig.name}`,
    },
    description: siteConfig.seo.defaultDescription,
    openGraph: {
      type: "website",
      locale: siteConfig.locale,
      title: siteConfig.name,
      description: siteConfig.seo.defaultDescription,
      siteName: siteConfig.name,
      ...(origin ? { url: "/", images: [{ url: siteConfig.seo.ogImage }] } : {}),
    },
    robots: { index, follow: index },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${bodyFont.variable} ${displayFont.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <a href="#main-content" className="skip-nav">
          Saltar al contenido
        </a>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
