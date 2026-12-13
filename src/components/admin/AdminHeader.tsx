import Link from "next/link";
import { adminLogout } from "@/actions/admin/session";
import { BookingAdminNav } from "./BookingAdminNav";

export function AdminHeader({ adminName, currentDateLabel }: { adminName: string; currentDateLabel: string }) {
  return <header className="border-b border-white/10 px-4 py-4 sm:px-6 lg:px-8">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><p className="font-semibold">{adminName}</p><p className="text-sm text-[--text-secondary] capitalize">{currentDateLabel}</p></div>
      <div className="flex flex-wrap items-center gap-2"><Link className="booking-secondary" href="/">Ver sitio</Link>
        <form action={adminLogout}><button className="booking-secondary">Cerrar sesión</button></form>
      </div>
    </div>
    <BookingAdminNav mobile />
  </header>;
}
