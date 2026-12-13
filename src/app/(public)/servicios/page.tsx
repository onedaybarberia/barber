import Link from "next/link";
import { connection } from "next/server";
import { listBookingServices } from "@/lib/booking";
import { formatBookingPrice } from "@/lib/booking-format";

export const metadata = {
  title: "Servicios",
  description: "Consulta los servicios y precios de ONE DAY Barbería.",
  alternates: { canonical: "/servicios" },
};

export default async function ServicesPage() {
  await connection();
  const services = await listBookingServices().catch(() => null);
  return <section className="section"><div className="container space-y-5">
    <h1 className="text-5xl">Servicios</h1>
    {services?.length ? <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{services.map((service) =>
      <li className="panel booking-panel" key={service.id}><h2>{service.name}</h2>
        {service.description && <p>{service.description}</p>}<p className="my-3 font-semibold">{formatBookingPrice(service.price)} MXN · 60 minutos</p>
        <Link className="booking-secondary" href="/reservar">Reservar cita</Link>
      </li>)}</ul> : <p>{services ? "Aún no hay servicios activos en el catálogo." : "No pudimos cargar el catálogo. Intenta de nuevo."}</p>}
  </div></section>;
}
