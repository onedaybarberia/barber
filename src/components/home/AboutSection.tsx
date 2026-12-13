import { siteConfig } from "@/config/site";
import { FadeIn } from "@/components/motion";
import { SectionTitle } from "@/components/shared/SectionTitle";

export function AboutSection() {
  return (
    <section id="nosotros" className="section scroll-mt-32">
      <div className="container grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(300px,0.82fr)] lg:items-start">
        <FadeIn>
          <SectionTitle
            label="Nuestra historia"
            title={`Desde ${siteConfig.foundedYear}, convertir el detalle en oficio.`}
            subtitle="ONE DAY nació con una idea clara: que la barbería vuelva a sentirse como un espacio de criterio, de oficio y de gusto por lo bien hecho."
          />

          <div className="space-y-5 pr-0 text-base leading-8 text-[--text-secondary] lg:pr-10">
            <p>
              Aquí cada servicio empieza escuchando, observando y proponiendo.
              No trabajamos para replicar un corte de moda sin contexto, sino
              para construir una imagen que encaje contigo y proyecte seguridad
              con naturalidad.
            </p>
            <p>
              Nos mueve la pasión por la técnica limpia, por la barba bien
              definida y por esa sensación exacta de salir del sillón con más
              aplomo que al entrar. Ese es el verdadero lujo: sentirte bien
              representado por tu propia presencia.
            </p>
          </div>
        </FadeIn>

        <FadeIn className="panel overflow-hidden p-7 md:p-8">
          <div className="gold-divider" />
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.24em] text-[--brand]">
            Nuestra forma de trabajar
          </p>
          <p className="mt-4 text-4xl leading-tight text-[--text-primary] md:text-5xl">
            Técnica refinada, atención sobria y un estándar que se nota sin
            necesidad de explicarlo.
          </p>

          <div className="mt-8 grid gap-4 border-t border-white/10 pt-6 sm:grid-cols-3">
            <div>
              <p className="text-3xl text-[--text-primary]">01</p>
              <p className="mt-2 text-sm leading-7 text-[--text-secondary]">
                Diagnóstico real de lo que favorece a tu rostro y estilo de
                vida.
              </p>
            </div>
            <div>
              <p className="text-3xl text-[--text-primary]">02</p>
              <p className="mt-2 text-sm leading-7 text-[--text-secondary]">
                Ejecución precisa, sin prisas que comprometan el resultado.
              </p>
            </div>
            <div>
              <p className="text-3xl text-[--text-primary]">03</p>
              <p className="mt-2 text-sm leading-7 text-[--text-secondary]">
                Terminación pensada para que tu imagen dure más que la visita.
              </p>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
