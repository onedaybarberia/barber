import { RiLeafLine, RiScissorsLine, RiStore3Line } from "react-icons/ri";
import { FadeIn, StaggerChildren } from "@/components/motion";

const pillars = [
  {
    title: "Selección profesional",
    description:
      "Elegimos fórmulas, herramientas y acabados que responden en la silla y siguen funcionando cuando te vas.",
    icon: RiStore3Line,
  },
  {
    title: "Cuidado con criterio",
    description:
      "La piel, la barba y el cabello merecen productos que acompañen el estilo sin sentirse pesados ni artificiales.",
    icon: RiLeafLine,
  },
  {
    title: "Hecho por barberos para barberos",
    description:
      "Nuestra curaduría nace de la práctica diaria: de lo que exige el oficio, no del ruido del aparador.",
    icon: RiScissorsLine,
  },
] as const;

export function SupplySection() {
  return (
    <section className="section">
      <div className="container">
        <div className="panel overflow-hidden px-6 py-8 md:px-10 md:py-10">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] lg:items-center">
            <FadeIn>
              <span className="eyebrow">Curaduría</span>
              <h2 className="mt-6 max-w-3xl text-4xl text-[--text-primary] md:text-5xl">
                Hecho por barberos para barberos.
              </h2>
              <p className="lead mt-5 max-w-2xl text-[--text-secondary]">
                Lo que usamos y recomendamos parte de una misma idea: un gran
                resultado no depende de excesos, sino de elegir bien cada
                detalle. Por eso nuestra selección responde al oficio, al
                confort y a una estética que se ve tan bien como se siente.
              </p>
            </FadeIn>

            <StaggerChildren className="grid gap-4">
              {pillars.map((pillar) => {
                const Icon = pillar.icon;

                return (
                  <FadeIn
                    key={pillar.title}
                    mode="child"
                    className="panel-muted px-5 py-5"
                  >
                    <div className="flex items-start gap-4">
                      <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-[--brand]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="text-2xl text-[--text-primary]">
                          {pillar.title}
                        </h3>
                        <p className="mt-2 text-sm leading-7 text-[--text-secondary]">
                          {pillar.description}
                        </p>
                      </div>
                    </div>
                  </FadeIn>
                );
              })}
            </StaggerChildren>
          </div>
        </div>
      </div>
    </section>
  );
}
