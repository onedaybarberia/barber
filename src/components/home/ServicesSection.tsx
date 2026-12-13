import { type IconType } from "react-icons";
import {
  RiScissorsCutLine,
  RiShieldStarLine,
  RiSparkling2Line,
  RiScales3Line,
} from "react-icons/ri";
import { FadeIn, StaggerChildren } from "@/components/motion";
import { SectionTitle } from "@/components/shared/SectionTitle";

interface ServiceItem {
  title: string;
  description: string;
  note: string;
  icon: IconType;
}

const services: ServiceItem[] = [
  {
    title: "Corte signature",
    description:
      "Una ejecución precisa que respeta proporciones, limpia contornos y deja un acabado que sigue viéndose bien cuando el día apenas empieza.",
    note: "Pensado para presencia diaria con carácter.",
    icon: RiScissorsCutLine,
  },
  {
    title: "Barba y perfilado",
    description:
      "Definición limpia, líneas con intención y volumen controlado para que la barba acompañe tu identidad sin robarle armonía al rostro.",
    note: "Para una imagen firme y bien resuelta.",
    icon: RiShieldStarLine,
  },
  {
    title: "Ritual premium",
    description:
      "Corte, barba y detalles de acabado en una sesión completa para quienes valoran el tiempo que toma hacer bien las cosas.",
    note: "La versión más pulida de tu estilo.",
    icon: RiSparkling2Line,
  },
  {
    title: "Asesoría de imagen",
    description:
      "No todo lo que está en tendencia favorece. Aquí traducimos textura, largo y forma en una propuesta que se sienta tuya.",
    note: "Criterio antes que improvisación.",
    icon: RiScales3Line,
  },
] as const;

export function ServicesSection() {
  return (
    <section id="servicios" className="section scroll-mt-32">
      <div className="container">
        <SectionTitle
          align="center"
          label="Servicios"
          title="Trabajamos estilo con precisión, no con fórmulas repetidas."
          subtitle="Cada servicio está pensado para elevar tu imagen desde el detalle correcto: estructura, limpieza, textura y una terminación que se sostiene con elegancia."
        />

        <StaggerChildren className="grid gap-5 md:grid-cols-2">
          {services.map((service) => {
            const Icon = service.icon;

            return (
              <FadeIn key={service.title} mode="child" className="h-full">
                <article className="panel-muted h-full p-6 md:p-7">
                  <div className="flex h-full flex-col">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[--brand]/20 bg-[--brand-soft] text-[--brand]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-6 text-3xl text-[--text-primary]">
                      {service.title}
                    </h3>
                    <p className="mt-4 text-base leading-8 text-[--text-secondary]">
                      {service.description}
                    </p>
                    <p className="mt-auto pt-6 text-sm font-semibold text-[--brand]">
                      {service.note}
                    </p>
                  </div>
                </article>
              </FadeIn>
            );
          })}
        </StaggerChildren>
      </div>
    </section>
  );
}
