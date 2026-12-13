import Link from "next/link";
import { RiMapPin2Line, RiPhoneLine, RiTimeLine } from "react-icons/ri";
import { siteConfig } from "@/config/site";
import { ROUTES } from "@/constants/routes";
import { Logo } from "@/components/shared/Logo";

const navigation = [
  { label: "Inicio", href: ROUTES.HOME },
  { label: "Servicios", href: `${ROUTES.HOME}#servicios` },
  { label: "Reservar", href: ROUTES.BOOKING },
  { label: "Nosotros", href: `${ROUTES.HOME}#nosotros` },
  { label: "Contacto", href: `${ROUTES.HOME}#contacto` },
] as const;

const contactItems = [
  {
    label: "Dirección",
    value: siteConfig.contact.address.formatted,
    href: siteConfig.contact.mapsUrl,
    icon: RiMapPin2Line,
  },
  {
    label: "Teléfono",
    value: siteConfig.contact.phone,
    href: siteConfig.contact.phoneHref,
    icon: RiPhoneLine,
  },
  {
    label: "Horario",
    value: siteConfig.contact.hoursSummary,
    href: `${ROUTES.HOME}#contacto`,
    icon: RiTimeLine,
  },
] as const;

export function Footer() {
  return (
    <footer className="mt-auto border-t border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.03),rgba(255,255,255,0))]">
      <div className="container section-sm">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_0.7fr_0.95fr]">
          <div className="max-w-md">
            <Logo size="md" />
            <p className="mt-5 max-w-sm text-base leading-8 text-[--text-secondary]">
              {siteConfig.tagline}
            </p>
            <p className="mt-5 text-sm leading-7 text-[--text-muted]">
              Desde {siteConfig.foundedYear}, ONE DAY Barbería trabaja imagen
              con precisión, oficio y una experiencia a la altura de tu estilo.
            </p>
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[--brand]">
              Navegación
            </p>
            <ul className="mt-5 space-y-3">
              {navigation.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-sm text-[--text-secondary] transition-colors hover:text-[--text-primary]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[--brand]">
              Contacto
            </p>
            <ul className="mt-5 space-y-4">
              {contactItems.map((item) => {
                const Icon = item.icon;

                return (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      className="group flex items-start gap-3 rounded-2xl border border-white/6 bg-white/[0.02] px-4 py-3 transition-colors hover:border-white/12 hover:bg-white/[0.04]"
                    >
                      <span className="mt-1 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-[--brand]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs font-semibold uppercase tracking-[0.18em] text-[--text-muted]">
                          {item.label}
                        </span>
                        <span className="mt-1 block text-sm leading-6 text-[--text-secondary] transition-colors group-hover:text-[--text-primary]">
                          {item.value}
                        </span>
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-sm text-[--text-muted] md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} {siteConfig.name}. Todos los derechos
            reservados.
          </p>
          <Link
            href={ROUTES.BOOKING}
            className="font-semibold text-[--brand] transition-colors hover:text-[#f0a42a]"
          >
            Agenda tu cita
          </Link>
        </div>
      </div>
    </footer>
  );
}
