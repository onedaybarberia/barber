"use client";

import { usePathname } from "next/navigation";
import { Logo } from "@/components/shared/Logo";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils/cn";
import {
  RiUserLine,
  RiCalendarCheckLine,
  RiBankCardLine,
  RiAlertLine,
} from "react-icons/ri";

const navItems = [
  { label: "Mi cuenta",    href: ROUTES.ACCOUNT.ROOT,         icon: RiUserLine,          exact: true },
  { label: "Mis citas",    href: ROUTES.ACCOUNT.APPOINTMENTS, icon: RiCalendarCheckLine },
  { label: "Mis pagos",    href: ROUTES.ACCOUNT.PAYMENTS,     icon: RiBankCardLine },
  { label: "Estado",       href: ROUTES.ACCOUNT.STATUS,       icon: RiAlertLine },
];

export function AccountSidebar() {
  const pathname = usePathname();

  const isActive = (href: string, exact = false) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");

  return (
    <aside className="hidden md:flex flex-col w-56 shrink-0 bg-[--surface-raised] border-r border-[--surface-border] min-h-screen">
      <div className="p-5 border-b border-[--surface-border]">
        <a href={ROUTES.HOME}>
          <Logo size="sm" />
        </a>
      </div>

      <nav className="flex-1 p-3" aria-label="Navegación de cuenta">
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
    </aside>
  );
}
