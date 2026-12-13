import Link from "next/link";
import { asc } from "drizzle-orm";
import { db, services } from "@/lib/db";
import { formatBookingPrice } from "@/lib/booking-format";

export const metadata = { title: "Servicios" };

export default async function ServicesAdminPage() {
  const items = await db.select().from(services).orderBy(asc(services.sortOrder), asc(services.name));
  return <div className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-4xl">Servicios</h1><Link className="booking-primary" href="/admin/servicios/nuevo">Nuevo servicio</Link></div>
    {items.length > 0 ? <ul className="panel booking-panel divide-y divide-white/10">{items.map((service) =>
      <li key={service.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
        <div><strong>{service.name}</strong><p className="text-sm text-[--text-secondary]">{formatBookingPrice(service.price)} · {service.isActive ? "Activo" : "Inactivo"} · Orden {service.sortOrder}</p></div>
        <Link className="booking-secondary" href={`/admin/servicios/${service.id}`}>Editar</Link>
      </li>)}</ul> : <p className="panel booking-panel">Crea el primer servicio para abrir la agenda.</p>}
  </div>;
}
