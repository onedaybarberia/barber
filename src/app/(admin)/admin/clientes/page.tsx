import type { Metadata } from "next";
import { ClientTable } from "@/components/admin/ClientTable";
import { getClientsForAdmin } from "@/lib/admin";
import { clientsFilterSchema } from "@/schemas/admin";

export const metadata: Metadata = {
  title: "Clientes",
  robots: { index: false, follow: false },
};

interface AdminClientesPageProps {
  searchParams: Promise<{
    query?: string;
    q?: string;
  }>;
}

export default async function AdminClientesPage({
  searchParams,
}: AdminClientesPageProps) {
  const params = await searchParams;
  const parsed = clientsFilterSchema.safeParse({
    query: params.query ?? params.q,
  });
  const query = parsed.success ? parsed.data.query : undefined;
  const clients = await getClientsForAdmin({ query });

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[--brand]">
            Clientes
          </p>
          <h1 className="mt-3 text-4xl text-[--text-primary] md:text-5xl">
            Sigue la relación con quienes ya pasaron por tu silla.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[--text-secondary] md:text-base">
            Consulta rápidamente el historial más reciente de cada cliente y
            detecta a quienes tienen mayor recurrencia.
          </p>
        </div>

        <form
          method="get"
          className="panel-muted flex w-full max-w-xl flex-col gap-3 p-4 sm:flex-row sm:items-end"
        >
          <label className="flex-1 text-sm text-[--text-secondary]">
            Buscar cliente
            <input
              type="search"
              name="query"
              defaultValue={query ?? ""}
              placeholder="Nombre, teléfono o correo"
              className="mt-2 h-11 w-full rounded-[--radius-md] border border-[--surface-border] bg-[--surface-inset] px-3 text-[--text-primary] outline-none transition-colors focus:border-[--brand]"
            />
          </label>
          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center rounded-[--radius-md] bg-[--brand] px-5 text-sm font-semibold text-[--text-inverse] transition-colors hover:bg-[--brand-hover]"
          >
            Buscar
          </button>
        </form>
      </section>

      <ClientTable clients={clients} />
    </div>
  );
}
