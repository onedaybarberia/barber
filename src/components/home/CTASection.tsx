import Link from "next/link";
import { RiArrowRightUpLine, RiPhoneLine } from "react-icons/ri";
import { siteConfig } from "@/config/site";
import { ROUTES } from "@/constants/routes";
import { FadeIn } from "@/components/motion";

export function CTASection() {
  return (
    <section className="section">
      <div className="container">
        <FadeIn className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[radial-gradient(circle_at_top_right,rgba(208,136,25,0.26),transparent_36%),linear-gradient(135deg,#111111,#050505)] px-6 py-10 shadow-[0_26px_70px_rgba(0,0,0,0.45)] md:px-10 md:py-12">
          <div className="absolute inset-y-0 right-0 hidden w-1/2 bg-[radial-gradient(circle,rgba(208,136,25,0.14),transparent_68%)] lg:block" />

          <div className="relative z-10 max-w-3xl">
            <span className="eyebrow">Reserva tu momento</span>
            <h2 className="mt-6 text-4xl text-[--text-primary] md:text-6xl">
              Tu mejor versión empieza aquí.
            </h2>
            <p className="lead mt-5 max-w-2xl text-[--text-secondary]">
              Dale a tu imagen el tiempo, la técnica y la atención que merece.
              Agenda hoy y entra al siguiente día con una presencia que te haga
              sentir en tu lugar.
            </p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <Link
                href={ROUTES.BOOKING}
                className="button-link"
                data-variant="primary"
              >
                Reservar cita
                <RiArrowRightUpLine className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href={siteConfig.contact.phoneHref}
                className="button-link"
                data-variant="secondary"
              >
                <RiPhoneLine className="h-4 w-4" aria-hidden="true" />
                Llamar ahora
              </a>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
