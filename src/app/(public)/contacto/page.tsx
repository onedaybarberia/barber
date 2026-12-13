import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Contacto y ubicación",
  description: `Dirección, horarios y cómo llegar a One Day Barber en ${siteConfig.contact.address.city}.`,
};

export default function ContactoPage() {
  return (
    <section className="section container">
      <h1>Contacto</h1>
      {/* Phase 2: Map embed, contact details, hours, contact form */}
    </section>
  );
}
