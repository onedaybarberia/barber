"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { RiCalendarScheduleLine, RiDashboardLine, RiScissorsLine, RiSettings3Line, RiTimeLine } from "react-icons/ri";

const links = [
  { label: "Resumen", href: "/admin", Icon: RiDashboardLine },
  { label: "Agenda", href: "/admin/agenda", Icon: RiCalendarScheduleLine },
  { label: "Citas", href: "/admin/citas", Icon: RiTimeLine },
  { label: "Servicios", href: "/admin/servicios", Icon: RiScissorsLine },
  { label: "Configuración", href: "/admin/configuracion", Icon: RiSettings3Line },
];

export function BookingAdminNav({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();
  return <nav className={mobile ? "booking-mobile-nav" : "px-4 py-5"} aria-label="Navegación administrativa">
    {links.map(({ label, href, Icon }) => {
      const active = pathname === href || (href !== "/admin" && pathname.startsWith(href + "/"));
      return <Link key={href} href={href} className="booking-admin-nav-link" aria-current={active ? "page" : undefined}>
        <Icon aria-hidden="true" /> {label}
      </Link>;
    })}
  </nav>;
}
