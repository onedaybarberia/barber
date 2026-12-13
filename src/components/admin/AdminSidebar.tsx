import Link from "next/link";
import { Logo } from "@/components/shared/Logo";
import { BookingAdminNav } from "./BookingAdminNav";

export function AdminSidebar() {
  return <aside className="sticky top-0 hidden h-screen w-[235px] shrink-0 border-r border-white/10 bg-[--surface-base] lg:block">
    <Link className="block px-6 py-7" href="/" aria-label="Ir al sitio público"><Logo size="sm" /></Link>
    <BookingAdminNav />
  </aside>;
}
