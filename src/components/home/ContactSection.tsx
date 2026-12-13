import { type IconType } from "react-icons";
import {
  RiArrowRightUpLine,
  RiMapPin2Line,
  RiPhoneLine,
  RiTimeLine,
} from "react-icons/ri";
import { siteConfig } from "@/config/site";
import { FadeIn, StaggerChildren } from "@/components/motion";
import { SectionTitle } from "@/components/shared/SectionTitle";

interface ContactCard {
  title: string;
  value: string;
  href: string;
  icon: IconType;
}

const contactCards: ContactCard[] = [
  {
    title: "Dirección",
    value: siteConfig.contact.address.formatted,
    href: siteConfig.contact.mapsUrl,
    icon: RiMapPin2Line,
  },
  {
    title: "Teléfono",
    value: siteConfig.contact.phone,
    href: siteConfig.contact.phoneHref,
    icon: RiPhoneLine,
  },
  {
    title: "Horario",
    value: siteConfig.contact.hoursSummary,
    href: siteConfig.contact.mapsUrl,
    icon: RiTimeLine,
  },
] as const;

export function ContactSection() {
  return (
    <section id="contacto" className="section scroll-mt-32">
      <div className="container grid gap-8 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
        <FadeIn>
          <SectionTitle
            label="Contacto"
            title="Encuentra el espacio donde tu estilo recibe la atención correcta."
            subtitle="Estamos en Chihuahua, listos para recibirte en un entorno limpio, sobrio y pensado para que el ritual de tu imagen se sienta a la altura."
          />

          <div className="panel-muted p-6 md:p-7">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[--brand]">
              Horarios
            </p>
            <div className="mt-5 space-y-3">
              {siteConfig.hours.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-4 border-b border-white/8 pb-3 text-sm text-[--text-secondary] last:border-b-0 last:pb-0"
                >
                  <span>{item.label}</span>
                  <span className="font-semibold text-[--text-primary]">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </FadeIn>

        <StaggerChildren className="grid gap-4">
          {contactCards.map((card) => {
            const Icon = card.icon;

            return (
              <FadeIn
                key={card.title}
                mode="child"
                className="panel h-full px-6 py-6 md:px-7"
              >
                <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
                  <div className="flex items-start gap-4">
                    <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[--brand]/20 bg-[--brand-soft] text-[--brand]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[--text-muted]">
                        {card.title}
                      </p>
                      <p className="mt-3 max-w-xl text-base leading-8 text-[--text-primary]">
                        {card.value}
                      </p>
                    </div>
                  </div>

                  <a
                    href={card.href}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[--brand] transition-colors hover:text-[#f0a42a]"
                  >
                    Abrir
                    <RiArrowRightUpLine className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </FadeIn>
            );
          })}
        </StaggerChildren>
      </div>
    </section>
  );
}
