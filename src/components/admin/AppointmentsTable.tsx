"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateAppointmentStatus } from "@/actions/admin/updateAppointmentStatus";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import type { AdminAppointmentListItem } from "@/lib/admin";
import { formatPhone } from "@/lib/utils/format";
import { EmptyState } from "./EmptyState";
import { StatusBadge } from "./StatusBadge";

interface AppointmentsTableProps {
  appointments: AdminAppointmentListItem[];
}

type FeedbackState =
  | {
      variant: "success" | "error";
      message: string;
    }
  | null;

export function AppointmentsTable({
  appointments,
}: AppointmentsTableProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const [pendingKey, setPendingKey] = useState<string | null>(null);

  const runStatusUpdate = (
    appointment: AdminAppointmentListItem,
    newStatus: "completed" | "cancelled" | "no_show",
    cancellationReason?: string
  ) => {
    setPendingKey(`${appointment.id}:${newStatus}`);
    setFeedback(null);

    startTransition(() => {
      void (async () => {
        const result = await updateAppointmentStatus({
          appointmentId: appointment.id,
          newStatus,
          cancellationReason,
        });

        if (!result.success) {
          setFeedback({ variant: "error", message: result.error });
          setPendingKey(null);
          return;
        }

        setFeedback({
          variant: "success",
          message:
            newStatus === "completed"
              ? "La cita quedó marcada como completada."
              : newStatus === "no_show"
                ? "La cita quedó marcada como no asistida."
                : "La cita quedó cancelada.",
        });
        setPendingKey(null);
        router.refresh();
      })();
    });
  };

  const handleCancel = (appointment: AdminAppointmentListItem) => {
    const reason = window.prompt(
      `Razón de cancelación para ${appointment.clientName}:`,
      appointment.cancellationReason ?? ""
    );

    if (reason === null) {
      return;
    }

    runStatusUpdate(appointment, "cancelled", reason);
  };

  if (appointments.length === 0) {
    return (
      <EmptyState
        title="No hay citas para estos filtros"
        description="Prueba con otra fecha o cambia el estado seleccionado para revisar una muestra distinta de la agenda."
      />
    );
  }

  return (
    <div className="space-y-4">
      {feedback ? (
        <Alert
          variant={feedback.variant === "success" ? "success" : "error"}
          title={feedback.variant === "success" ? "Actualización lista" : "No pudimos actualizar"}
        >
          {feedback.message}
        </Alert>
      ) : null}

      <div className="panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-white/8">
            <thead className="bg-white/[0.02]">
              <tr className="text-left text-xs font-semibold uppercase tracking-[0.18em] text-[--text-muted]">
                <th className="px-5 py-4">Hora</th>
                <th className="px-5 py-4">Cliente</th>
                <th className="px-5 py-4">Servicio</th>
                <th className="px-5 py-4">Estado</th>
                <th className="px-5 py-4">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {appointments.map((appointment) => {
                const canUpdate = appointment.status === "booked";

                return (
                  <tr key={appointment.id} className="align-top">
                    <td className="px-5 py-4 text-sm leading-7 text-[--text-secondary]">
                      <span className="block font-semibold text-[--text-primary]">
                        {appointment.timeLabel}
                      </span>
                      <span className="block text-[--text-muted]">
                        {appointment.bookingRef}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm leading-7 text-[--text-secondary]">
                      <span className="block font-semibold text-[--text-primary]">
                        {appointment.clientName}
                      </span>
                      <span className="block">
                        {appointment.clientPhone
                          ? formatPhone(appointment.clientPhone)
                          : "Sin teléfono"}
                      </span>
                      <span className="block text-[--text-muted]">
                        {appointment.clientEmail}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm leading-7 text-[--text-secondary]">
                      <span className="block font-semibold text-[--text-primary]">
                        {appointment.serviceName}
                      </span>
                      {appointment.internalNotes ? (
                        <span className="mt-1 block text-[--text-muted]">
                          Nota interna: {appointment.internalNotes}
                        </span>
                      ) : null}
                      {appointment.cancellationReason ? (
                        <span className="mt-1 block text-[--text-muted]">
                          Razón: {appointment.cancellationReason}
                        </span>
                      ) : null}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={appointment.status} />
                    </td>

                    <td className="px-5 py-4">
                      {canUpdate ? (
                        <div className="flex flex-wrap gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={isPending}
                            loading={pendingKey === `${appointment.id}:completed`}
                            onClick={() =>
                              runStatusUpdate(appointment, "completed")
                            }
                          >
                            Completar
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={isPending}
                            loading={pendingKey === `${appointment.id}:no_show`}
                            onClick={() =>
                              runStatusUpdate(appointment, "no_show")
                            }
                          >
                            No show
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="danger"
                            disabled={isPending}
                            loading={pendingKey === `${appointment.id}:cancelled`}
                            onClick={() => handleCancel(appointment)}
                          >
                            Cancelar
                          </Button>
                        </div>
                      ) : (
                        <span className="text-sm text-[--text-muted]">
                          Sin acciones disponibles
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
