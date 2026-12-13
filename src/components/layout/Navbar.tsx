"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { RiArrowRightUpLine, RiCloseLine, RiMenu4Line } from "react-icons/ri";
import { siteConfig } from "@/config/site";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils/cn";
import { Logo } from "@/components/shared/Logo";

const navigation = [
  { label: "Inicio", href: ROUTES.HOME },
  { label: "Servicios", href: `${ROUTES.HOME}#servicios` },
  { label: "Reservar", href: ROUTES.BOOKING },
  { label: "Nosotros", href: `${ROUTES.HOME}#nosotros` },
  { label: "Contacto", href: `${ROUTES.HOME}#contacto` },
] as const;

function subscribeToScroll(notify: () => void) {
  window.addEventListener("scroll", notify, { passive: true });
  return () => window.removeEventListener("scroll", notify);
}

export function Navbar() {
  const pathname = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const mobileOpen = openOn === pathname;
  const closeMenu = () => setOpenOn(null);
  const scrolled = useSyncExternalStore(subscribeToScroll, () => window.scrollY > 24, () => false);
  const isHome = pathname === ROUTES.HOME;
  const isSolid = !isHome || scrolled || mobileOpen;

  useEffect(() => {
    if (!mobileOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 w-full transition-all duration-300",
          isSolid
            ? "border-b border-white/10 bg-black/85 shadow-[0_20px_50px_rgba(0,0,0,0.45)] backdrop-blur-xl"
            : "border-b border-transparent bg-transparent"
        )}
        style={{ height: "var(--navbar-height)" }}
      >
        <nav
          aria-label="Navegación principal"
          className="container flex h-full items-center justify-between gap-6"
        >
          <Link href={ROUTES.HOME} aria-label={`${siteConfig.name} - Inicio`}>
            <Logo size="sm" />
          </Link>

          <ul className="hidden items-center gap-7 lg:flex">
            {navigation.map((item) => {
              const isActive =
                item.href === ROUTES.BOOKING
                  ? pathname === ROUTES.BOOKING
                  : item.href === ROUTES.HOME && pathname === ROUTES.HOME;

              return (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className={cn(
                      "text-sm font-semibold tracking-[0.12em] uppercase transition-colors duration-150",
                      isActive ? "text-[--text-primary]" : "text-[--text-secondary]",
                      "hover:text-[--text-primary]"
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="hidden items-center gap-4 lg:flex">
            <a
              href={siteConfig.contact.phoneHref}
              className="text-sm font-medium text-[--text-secondary] transition-colors hover:text-[--text-primary]"
            >
              {siteConfig.contact.phone}
            </a>
            <Link
              href={ROUTES.BOOKING}
              className="button-link"
              data-variant="primary"
            >
              Reservar cita
              <RiArrowRightUpLine className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <button
            type="button"
            aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            onClick={() => setOpenOn(mobileOpen ? null : pathname)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[--text-primary] transition-colors hover:border-white/20 hover:bg-white/10 lg:hidden"
          >
            {mobileOpen ? (
              <RiCloseLine className="h-5 w-5" aria-hidden="true" />
            ) : (
              <RiMenu4Line className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </nav>
      </header>

      <AnimatePresence>
        {mobileOpen ? (
          <>
            <motion.button
              key="navbar-backdrop"
              type="button"
              aria-label="Cerrar menú móvil"
              className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeMenu}
            />
            <motion.aside
              key="navbar-drawer"
              id="mobile-navigation"
              className="fixed inset-y-0 right-0 z-50 flex w-[min(88vw,24rem)] flex-col border-l border-white/10 bg-[#050505]/95 px-6 pb-8 pt-6 shadow-[0_30px_80px_rgba(0,0,0,0.55)] backdrop-blur-2xl lg:hidden"
              initial={{ opacity: 0, x: 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 28 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex items-center justify-between">
                <Link href={ROUTES.HOME} onClick={closeMenu}>
                  <Logo size="sm" />
                </Link>
                <button
                  type="button"
                  aria-label="Cerrar menú"
                  onClick={closeMenu}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-[--text-primary]"
                >
                  <RiCloseLine className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-8 rounded-[1.75rem] border border-[--brand]/20 bg-[--brand-soft] px-4 py-4">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[--brand]">
                  {siteConfig.contact.hoursSummary}
                </p>
                <p className="mt-2 text-sm leading-7 text-[--text-secondary]">
                  {siteConfig.contact.address.city}, {siteConfig.contact.address.state}
                </p>
              </div>

              <nav aria-label="Menú móvil" className="mt-8">
                <ul className="space-y-2">
                  {navigation.map((item) => (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        onClick={closeMenu}
                        className="flex items-center justify-between rounded-2xl border border-transparent px-4 py-3 text-base font-semibold text-[--text-primary] transition-colors hover:border-white/10 hover:bg-white/5"
                      >
                        <span>{item.label}</span>
                        <RiArrowRightUpLine className="h-4 w-4 text-[--brand]" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>

              <div className="mt-auto space-y-4 pt-8">
                <a
                  href={siteConfig.contact.phoneHref}
                  className="block text-sm text-[--text-secondary]"
                >
                  {siteConfig.contact.phone}
                </a>
                <Link
                  href={ROUTES.BOOKING}
                  onClick={closeMenu}
                  className="button-link w-full"
                  data-variant="primary"
                >
                  Reservar cita
                </Link>
              </div>
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>
    </>
  );
}
