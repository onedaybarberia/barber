import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = {
  title: "Galería",
  robots: { index: false, follow: false },
};

export default function AdminGaleriaPage() {
  return (
    <div>
      <PageHeader title="Galería" description="Fotos publicadas en el sitio." />
      {/* Phase 3: GalleryManager with upload, sort, delete */}
    </div>
  );
}
