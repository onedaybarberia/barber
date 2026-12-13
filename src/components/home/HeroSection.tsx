import Image from "next/image";
import Link from "next/link";
import {
  RiArrowRightLine,
  RiArrowRightUpLine,
  RiScissorsCutLine,
  RiShieldStarLine,
  RiSparkling2Line,
} from "react-icons/ri";
import { siteConfig } from "@/config/site";
import { ROUTES } from "@/constants/routes";
import { FadeIn, StaggerChildren } from "@/components/motion";

const highlights = [
  {
    title: "Corte con criterio",
    description: "Forma, proporción y acabado pensados para ti.",
    icon: RiScissorsCutLine,
  },
  {
    title: "Presencia impecable",
    description: "Un resultado sobrio, actual y fácil de sostener.",
    icon: RiShieldStarLine,
  },
  {
    title: "Detalle que se siente",
    description: "Técnica fina y atención sin prisas innecesarias.",
    icon: RiSparkling2Line,
  },
] as const;

export function HeroSection() {
  return (
    <section
      id="inicio"
      className="relative isolate overflow-hidden border-b border-white/6"
    >
      <div className="absolute inset-0">
        <Image
          src="/images/hero-barber.svg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-60"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.92)_0%,rgba(0,0,0,0.68)_52%,rgba(0,0,0,0.88)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(208,136,25,0.16),transparent_24%)]" />
      </div>

      <div className="container relative z-10 py-10 md:py-14">
        <div className="grid min-h-[calc(100svh-var(--navbar-height)-2rem)] gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)] lg:items-end">
          <StaggerChildren className="flex max-w-3xl flex-col justify-center py-10 md:py-14">
            <FadeIn mode="child">
              <span className="eyebrow">
                Chihuahua · Desde {siteConfig.foundedYear}
              </span>
            </FadeIn>

            <FadeIn mode="child">
              <h1 className="mt-6 max-w-4xl text-5xl text-[--text-primary] sm:text-6xl md:text-7xl">
                Cada corte es una forma de presentarte antes de decir una
                palabra.
              </h1>
            </FadeIn>

            <FadeIn mode="child">
              <p className="lead mt-6 max-w-2xl text-[--text-secondary]">
                En {siteConfig.name} trabajamos imagen con técnica, criterio y
                detalle. El resultado no busca llamar la atención por exceso,
                sino dejar una impresión limpia, segura y difícil de olvidar.
              </p>
            </FadeIn>

            <FadeIn mode="child">
              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <Link
                  href={ROUTES.BOOKING}
                  className="button-link"
                  data-variant="primary"
                >
                  Reservar cita
                  <RiArrowRightUpLine className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href={`${ROUTES.HOME}#servicios`}
                  className="button-link"
                  data-variant="secondary"
                >
                  Ver servicios
                  <RiArrowRightLine className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </FadeIn>

            <StaggerChildren className="mt-10 grid gap-4 md:grid-cols-3">
              {highlights.map((item) => {
                const Icon = item.icon;

                return (
                  <FadeIn
                    key={item.title}
                    mode="child"
                    className="panel px-5 py-5"
                  >
                    <div className="flex items-start gap-4">
                      <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[--brand]/20 bg-[--brand-soft] text-[--brand]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <h2 className="text-2xl text-[--text-primary]">
                          {item.title}
                        </h2>
                        <p className="mt-2 text-sm leading-7 text-[--text-secondary]">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </FadeIn>
                );
              })}
            </StaggerChildren>
          </StaggerChildren>

          <FadeIn className="flex items-end lg:justify-end">
            <div className="panel relative w-full max-w-md overflow-hidden p-7 md:p-8">
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[--brand] to-transparent" />
              <span className="eyebrow">Presencia con oficio</span>
              <p className="mt-6 text-3xl leading-tight text-[--text-primary] md:text-4xl">
                La primera impresión no avisa. Mejor que te encuentre listo.
              </p>

              <div className="mt-8 space-y-5 border-t border-white/10 pt-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[--text-muted]">
                    Ubicación
                  </p>
                  <p className="mt-2 text-sm leading-7 text-[--text-secondary]">
                    {siteConfig.contact.address.formatted}
                  </p>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[--text-muted]">
                      Horario
                    </p>
                    <p className="mt-2 text-sm text-[--text-secondary]">
                      {siteConfig.contact.hoursSummary}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[--text-muted]">
                      Reserva
                    </p>
                    <a
                      href={siteConfig.contact.phoneHref}
                      className="mt-2 inline-flex text-sm font-semibold text-[--brand] transition-colors hover:text-[#f0a42a]"
                    >
                      {siteConfig.contact.phone}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
