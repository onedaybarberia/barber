import type { Metadata } from "next";
import { UserTable } from "@/components/admin/UserTable";
import { getUsersForAdmin } from "@/lib/enforcement";
import { adminUsersFilterSchema } from "@/schemas/penalty";

export const metadata: Metadata = {
  title: "Usuarios",
  robots: { index: false, follow: false },
};

interface UsuariosPageProps {
  searchParams: Promise<{
    status?: "all" | "active" | "locked" | "suspended";
    query?: string;
  }>;
}

export default async function UsuariosPage({
  searchParams,
}: UsuariosPageProps) {
  const params = await searchParams;
  const parsed = adminUsersFilterSchema.safeParse(params);
  const filters = parsed.success
    ? parsed.data
    : {
        status: "all" as const,
        query: undefined,
      };
  const users = await getUsersForAdmin(filters);

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[--brand]">
            Usuarios
          </p>
          <h1 className="mt-3 text-4xl text-[--text-primary] md:text-5xl">
            Supervisa bloqueos, pendientes y cuentas activas desde una sola tabla.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[--text-secondary] md:text-base">
            Aqui puedes detectar rapidamente quienes tienen penalizaciones
            activas, aplicar bloqueos manuales o liberar cuentas cuando el caso
            ya quedo resuelto.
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
              <option value="all">Todos</option>
              <option value="active">Activos</option>
              <option value="locked">Bloqueados</option>
              <option value="suspended">Suspendidos</option>
            </select>
          </label>

          <label className="text-sm text-[--text-secondary]">
            Buscar
            <input
              type="search"
              name="query"
              defaultValue={filters.query ?? ""}
              placeholder="Nombre, telefono o correo"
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

      <UserTable users={users} />
    </div>
  );
}
