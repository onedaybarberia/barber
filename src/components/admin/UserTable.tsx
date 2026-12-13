import type { AdminUserListItem } from "@/lib/enforcement";
import { formatPhone } from "@/lib/utils/format";
import { EmptyState } from "./EmptyState";
import { LockUserButton } from "./LockUserButton";
import { UserStatusBadge } from "./UserStatusBadge";

interface UserTableProps {
  users: AdminUserListItem[];
}

const dateFormatter = new Intl.DateTimeFormat("es-MX", {
  timeZone: "America/Mexico_City",
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function UserTable({ users }: UserTableProps) {
  if (users.length === 0) {
    return (
      <EmptyState
        title="No hay usuarios para estos filtros"
        description="Prueba con otra búsqueda o cambia el estado para revisar otro segmento de la base."
      />
    );
  }

  return (
    <div className="panel overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-white/8">
          <thead className="bg-white/[0.02]">
            <tr className="text-left text-xs font-semibold uppercase tracking-[0.18em] text-[--text-muted]">
              <th className="px-5 py-4">Usuario</th>
              <th className="px-5 py-4">Contacto</th>
              <th className="px-5 py-4">Estado</th>
              <th className="px-5 py-4">Penalizaciones</th>
              <th className="px-5 py-4">Ultima</th>
              <th className="px-5 py-4">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/8">
            {users.map((user) => (
              <tr key={user.id} className="align-top">
                <td className="px-5 py-4">
                  <p className="font-semibold text-[--text-primary]">
                    {user.name}
                  </p>
                  {user.lockReason ? (
                    <p className="mt-2 text-sm leading-7 text-[--text-muted]">
                      {user.lockReason}
                    </p>
                  ) : null}
                </td>

                <td className="px-5 py-4 text-sm leading-7 text-[--text-secondary]">
                  <span className="block">
                    {user.phone ? formatPhone(user.phone) : "Sin telefono"}
                  </span>
                  <span className="block text-[--text-muted]">{user.email}</span>
                </td>

                <td className="px-5 py-4">
                  <UserStatusBadge
                    status={user.status}
                    isLocked={user.isLocked}
                    pendingPenalties={user.pendingPenalties}
                  />
                </td>

                <td className="px-5 py-4 text-sm leading-7 text-[--text-secondary]">
                  <span className="block font-semibold text-[--text-primary]">
                    {user.totalPenalties}
                  </span>
                  <span className="block text-[--text-muted]">
                    Pendientes: {user.pendingPenalties}
                  </span>
                </td>

                <td className="px-5 py-4 text-sm text-[--text-secondary]">
                  {user.lastPenaltyAt
                    ? dateFormatter.format(new Date(user.lastPenaltyAt))
                    : "Sin historial"}
                </td>

                <td className="px-5 py-4">
                  <LockUserButton userId={user.id} isLocked={user.isLocked} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
