import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, services } from "@/lib/db";
import { AdminServiceForm } from "@/components/admin/AdminServiceForm";

export const metadata = { title: "Editar servicio" };
export default async function EditServicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const [service] = await db.select().from(services).where(eq(services.id, id)).limit(1);
  if (!service) notFound();
  return <div className="space-y-5"><Link className="booking-link" href="/admin/servicios">Volver a servicios</Link><h1 className="text-4xl">Editar servicio</h1><AdminServiceForm service={service} /></div>;
}
