import { FadeIn, StaggerChildren } from "@/components/motion";
import { SectionTitle } from "@/components/shared/SectionTitle";

const experienceNotes = [
  {
    title: "Leemos antes de ejecutar",
    description:
      "No todo corte le queda bien a todo mundo. Observamos proporciones, textura y ritmo de vida para proponer con intención.",
  },
  {
    title: "Preferimos precisión a prisa",
    description:
      "El buen gusto también se construye en los tiempos correctos: sin ruido, sin descuidos y sin atajos que se noten después.",
  },
  {
    title: "La experiencia sigue contigo",
    description:
      "El objetivo no es que salgas arreglado por una hora, sino que tu imagen sostenga seguridad durante el resto del día.",
  },
] as const;

export function ExperienceSection() {
  return (
    <section className="section">
      <div className="container grid gap-8 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.92fr)]">
        <FadeIn>
          <SectionTitle
            label="Experiencia"
            title="Aquí no vienes solo a verte mejor. Vienes a sentirte más seguro en tu propia piel."
            subtitle="La diferencia se percibe en lo que a veces no se dice: una bienvenida sobria, una conversación clara sobre lo que te favorece y un resultado que no depende del espejo para sentirse correcto."
          />

          <div className="space-y-5 pr-0 text-base leading-8 text-[--text-secondary] lg:pr-10">
            <p>
              ONE DAY Barbería está pensada para hombres que valoran la
              identidad, la presencia y el oficio detrás de una imagen bien
              construida. No buscamos cambiar quién eres, sino afinar cómo se
              percibe tu versión más segura.
            </p>
            <p>
              Cuando el estilo se trabaja con criterio, la confianza deja de
              verse forzada. Simplemente aparece.
            </p>
          </div>
        </FadeIn>

        <StaggerChildren className="grid gap-4">
          {experienceNotes.map((item) => (
            <FadeIn
              key={item.title}
              mode="child"
              className="panel-muted px-6 py-6 md:px-7"
            >
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[--brand]">
                Experiencia ONE DAY
              </p>
              <h3 className="mt-3 text-3xl text-[--text-primary]">
                {item.title}
              </h3>
              <p className="mt-4 text-base leading-8 text-[--text-secondary]">
                {item.description}
              </p>
            </FadeIn>
          ))}
        </StaggerChildren>
      </div>
    </section>
  );
}
