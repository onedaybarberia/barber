import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = {
  title: "Testimonios",
  robots: { index: false, follow: false },
};

export default function AdminTestimoniosPage() {
  return (
    <div>
      <PageHeader
        title="Testimonios"
        description="Aprueba y ordena reseñas de clientes."
      />
      {/* Phase 3: TestimonialManager */}
    </div>
  );
}
