import Link from "next/link";
import { AdminServiceForm } from "@/components/admin/AdminServiceForm";

export const metadata = { title: "Nuevo servicio" };
export default function NewServicePage() {
  return <div className="space-y-5"><Link className="booking-link" href="/admin/servicios">Volver a servicios</Link><h1 className="text-4xl">Nuevo servicio</h1><AdminServiceForm /></div>;
}
