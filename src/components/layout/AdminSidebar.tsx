"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { Logo } from "@/components/shared/Logo";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils/cn";
import {
  RiDashboardLine,
  RiCalendarLine,
  RiScissorsLine,
  RiGroup2Line,
  RiAlertLine,
  RiBankCardLine,
  RiSettings3Line,
  RiLockLine,
  RiImageLine,
  RiStarLine,
} from "react-icons/ri";

const navItems = [
  { label: "Dashboard",     href: ROUTES.ADMIN.ROOT,          icon: RiDashboardLine, exact: true },
  { label: "Agenda",        href: ROUTES.ADMIN.SCHEDULE,      icon: RiCalendarLine },
  { label: "Citas",         href: ROUTES.ADMIN.APPOINTMENTS,  icon: RiScissorsLine },
  { label: "Bloqueos",      href: ROUTES.ADMIN.BLOCKS,        icon: RiLockLine },
  { label: "Servicios",     href: ROUTES.ADMIN.SERVICES,      icon: RiScissorsLine },
  { label: "Clientes",      href: ROUTES.ADMIN.CLIENTS,       icon: RiGroup2Line },
  { label: "Penalizaciones",href: ROUTES.ADMIN.PENALTIES,     icon: RiAlertLine },
  { label: "Pagos",         href: ROUTES.ADMIN.PAYMENTS,      icon: RiBankCardLine },
  { label: "Galería",       href: ROUTES.ADMIN.GALLERY,       icon: RiImageLine },
  { label: "Testimonios",   href: ROUTES.ADMIN.TESTIMONIALS,  icon: RiStarLine },
  { label: "Configuración", href: ROUTES.ADMIN.SETTINGS,      icon: RiSettings3Line },
];

export function AdminSidebar() {
  const pathname = usePathname();

  const isActive = (href: string, exact = false) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");

  return (
    <aside className="hidden lg:flex flex-col w-60 shrink-0 bg-[--surface-raised] border-r border-[--surface-border] h-screen sticky top-0 overflow-y-auto">
      <div className="p-5 border-b border-[--surface-border]">
        <Link href={ROUTES.HOME} aria-label="Ir al sitio">
          <Logo size="sm" />
        </Link>
      </div>

      <nav className="flex-1 p-3 overflow-y-auto" aria-label="Navegación de administrador">
        <ul className="flex flex-col gap-0.5 list-none">
          {navItems.map(({ label, href, icon: Icon, exact }) => {
            const active = isActive(href, exact);
            return (
              <li key={href}>
                <a
                  href={href}
                  className={cn(
                    "flex items-center gap-3 h-10 px-3 rounded-[--radius-md] text-sm font-medium transition-colors duration-150",
                    active
                      ? "bg-[oklch(from_#d08819_l_c_h_/_0.15)] text-[--brand]"
                      : "text-[--text-secondary] hover:text-[--text-primary] hover:bg-[--surface-hover]"
                  )}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  {label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-3 border-t border-[--surface-border]">
        <Link
          href="/"
          className="flex items-center gap-3 h-10 px-3 rounded-[--radius-md] text-sm text-[--text-muted] hover:text-[--text-secondary] hover:bg-[--surface-hover] transition-colors"
        >
          ← Ver sitio
        </Link>
      </div>
    </aside>
  );
}
