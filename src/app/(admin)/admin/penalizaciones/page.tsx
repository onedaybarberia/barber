import type { Metadata } from "next";
import { PenaltiesTable } from "@/components/admin/PenaltiesTable";
import { getPenaltiesForAdmin } from "@/lib/penalties";
import { adminPenaltiesFilterSchema } from "@/schemas/penalty";

export const metadata: Metadata = {
  title: "Penalizaciones",
  robots: { index: false, follow: false },
};

interface PenalizacionesPageProps {
  searchParams: Promise<{
    status?: "all" | "pending" | "paid" | "waived";
    query?: string;
  }>;
}

export default async function PenalizacionesPage({
  searchParams,
}: PenalizacionesPageProps) {
  const params = await searchParams;
  const parsed = adminPenaltiesFilterSchema.safeParse(params);
  const filters = parsed.success
    ? parsed.data
    : {
        status: "all" as const,
        query: undefined,
      };
  const penalties = await getPenaltiesForAdmin(filters);

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[--brand]">
            Penalizaciones
          </p>
          <h1 className="mt-3 text-4xl text-[--text-primary] md:text-5xl">
            Resuelve no-shows y cancelaciones tardias sin perder trazabilidad.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[--text-secondary] md:text-base">
            Esta vista concentra los cargos pendientes derivados de ausencias o
            cancelaciones fuera de ventana, junto con la capacidad de retirarlos
            desde administracion.
          </p>
        </div>

        <form
          method="get"
          className="panel-muted grid w-full max-w-3xl gap-3 p-4 md:grid-cols-[220px_minmax(0,1fr)_auto]"
        >
          <label className="text-sm text-[--text-secondary]">
            Estado
            <select
              name="status"
              defaultValue={filters.status}
              className="mt-2 h-11 w-full rounded-[--radius-md] border border-[--surface-border] bg-[--surface-inset] px-3 text-[--text-primary] outline-none transition-colors focus:border-[--brand]"
            >
              <option value="all">Todas</option>
              <option value="pending">Pendientes</option>
              <option value="paid">Pagadas</option>
              <option value="waived">Retiradas</option>
            </select>
          </label>

          <label className="text-sm text-[--text-secondary]">
            Buscar
            <input
              type="search"
              name="query"
              defaultValue={filters.query ?? ""}
              placeholder="Cliente, telefono o folio"
              className="mt-2 h-11 w-full rounded-[--radius-md] border border-[--surface-border] bg-[--surface-inset] px-3 text-[--text-primary] outline-none transition-colors focus:border-[--brand]"
            />
          </label>

          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center self-end rounded-[--radius-md] bg-[--brand] px-5 text-sm font-semibold text-[--text-inverse] transition-colors hover:bg-[--brand-hover]"
          >
            Filtrar
          </button>
        </form>
      </section>

      <PenaltiesTable penalties={penalties} />
    </div>
  );
}
