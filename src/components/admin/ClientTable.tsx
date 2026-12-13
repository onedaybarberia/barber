import type { ClientListItem } from "@/lib/admin";
import { formatPhone } from "@/lib/utils/format";
import { EmptyState } from "./EmptyState";
import { StatusBadge } from "./StatusBadge";

interface ClientTableProps {
  clients: ClientListItem[];
}

const dateFormatter = new Intl.DateTimeFormat("es-MX", {
  timeZone: "America/Mexico_City",
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function ClientTable({ clients }: ClientTableProps) {
  if (clients.length === 0) {
    return (
      <EmptyState
        title="No encontramos clientes con esos criterios"
        description="Ajusta la búsqueda o vuelve a intentarlo más tarde para revisar la base completa."
      />
    );
  }

  return (
    <div className="panel overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-white/8">
          <thead className="bg-white/[0.02]">
            <tr className="text-left text-xs font-semibold uppercase tracking-[0.18em] text-[--text-muted]">
              <th className="px-5 py-4">Cliente</th>
              <th className="px-5 py-4">Contacto</th>
              <th className="px-5 py-4">Citas</th>
              <th className="px-5 py-4">Última visita</th>
              <th className="px-5 py-4">Estado reciente</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/8">
            {clients.map((client) => (
              <tr key={client.id} className="align-top">
                <td className="px-5 py-4">
                  <p className="font-semibold text-[--text-primary]">
                    {client.name}
                  </p>
                </td>
                <td className="px-5 py-4 text-sm leading-7 text-[--text-secondary]">
                  <span className="block">
                    {client.phone ? formatPhone(client.phone) : "Sin teléfono"}
                  </span>
                  <span className="block text-[--text-muted]">{client.email}</span>
                </td>
                <td className="px-5 py-4 text-sm font-semibold text-[--text-primary]">
                  {client.totalAppointments}
                </td>
                <td className="px-5 py-4 text-sm text-[--text-secondary]">
                  {client.lastAppointmentAt
                    ? dateFormatter.format(new Date(client.lastAppointmentAt))
                    : "Sin citas"}
                </td>
                <td className="px-5 py-4">
                  {client.lastStatus ? (
                    <StatusBadge status={client.lastStatus} />
                  ) : (
                    <span className="text-sm text-[--text-muted]">Sin registro</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
