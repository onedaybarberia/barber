import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { siteOrigin } from "@/lib/site-origin";
import {
  AboutSection,
  CTASection,
  ContactSection,
  ExperienceSection,
  HeroSection,
  ServicesSection,
  SupplySection,
} from "@/components/home";

export async function generateMetadata(): Promise<Metadata> {
  if (!await siteOrigin()) return {};
  return {
    alternates: { canonical: "/" },
    openGraph: {
      title: siteConfig.name,
      description: siteConfig.seo.defaultDescription,
      url: "/",
      images: [{ url: siteConfig.seo.ogImage }],
    },
  };
}

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "HairSalon",
  name: siteConfig.name,
  description: siteConfig.description,
  telephone: siteConfig.contact.phone,
  address: {
    "@type": "PostalAddress",
    streetAddress: `${siteConfig.contact.address.line1}, ${siteConfig.contact.address.line2}`,
    addressLocality: siteConfig.contact.address.city,
    addressRegion: siteConfig.contact.address.state,
    postalCode: siteConfig.contact.address.zip,
    addressCountry: siteConfig.contact.address.country,
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ],
      opens: "11:00",
      closes: "20:00",
    },
  ],
};

export default async function HomePage() {
  const origin = await siteOrigin();
  const urls = origin ? { url: origin, image: new URL(siteConfig.seo.ogImage, origin).href } : {};
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify({ ...jsonLd, ...urls }).replace(/</g, "\\u003c") }}
      />
      <HeroSection />
      <ServicesSection />
      <AboutSection />
      <SupplySection />
      <ExperienceSection />
      <CTASection />
      <ContactSection />
    </>
  );
}
