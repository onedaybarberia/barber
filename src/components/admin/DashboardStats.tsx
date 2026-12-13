import Link from "next/link";
import type { DashboardStatsData } from "@/lib/admin";
import { StatusBadge } from "./StatusBadge";

interface DashboardStatsProps {
  stats: DashboardStatsData;
}

export function DashboardStats({ stats }: DashboardStatsProps) {
  const cards = [
    { label: "Citas del día", value: stats.totalAppointments },
    { label: "Reservadas", value: stats.bookedCount },
    { label: "Completadas", value: stats.completedCount },
    { label: "Canceladas", value: stats.cancelledCount },
    { label: "No show", value: stats.noShowCount },
    { label: "Bloqueos activos", value: stats.blockedCount },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <article key={card.label} className="panel p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[--text-muted]">
              {card.label}
            </p>
            <p className="mt-4 text-5xl text-[--text-primary]">{card.value}</p>
          </article>
        ))}
      </div>

      <section className="panel p-6 md:p-7">
        <div className="flex flex-col gap-3 border-b border-white/8 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[--brand]">
              Próximas citas
            </p>
            <p className="mt-2 text-sm leading-7 text-[--text-secondary]">
              Las reservas activas más próximas dentro de la jornada seleccionada.
            </p>
          </div>
          <Link
            href={`/admin/citas?date=${stats.date}`}
            className="inline-flex items-center rounded-full border border-white/10 px-4 py-2 text-sm font-semibold text-[--text-primary] transition-colors hover:border-[--brand]/35 hover:bg-white/[0.03]"
          >
            Ver todas
          </Link>
        </div>

        {stats.upcomingAppointments.length > 0 ? (
          <div className="mt-5 divide-y divide-white/8">
            {stats.upcomingAppointments.map((appointment) => (
              <div
                key={appointment.id}
                className="flex flex-col gap-4 py-4 md:flex-row md:items-center md:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="text-lg text-[--text-primary]">
                      {appointment.clientName}
                    </p>
                    <StatusBadge status={appointment.status} />
                  </div>
                  <p className="mt-2 text-sm leading-7 text-[--text-secondary]">
                    {appointment.serviceName} · {appointment.timeLabel}
                  </p>
                </div>

                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[--text-muted]">
                  {appointment.bookingRef}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-5 text-sm leading-7 text-[--text-secondary]">
            No hay citas reservadas por venir en este día.
          </p>
        )}
      </section>
    </div>
  );
}
