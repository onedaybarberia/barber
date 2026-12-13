"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { waivePenalty } from "@/actions/admin/waivePenalty";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { AdminPenaltyListItem } from "@/lib/penalties";
import { formatCurrency, formatPhone } from "@/lib/utils/format";
import { EmptyState } from "./EmptyState";

interface PenaltiesTableProps {
  penalties: AdminPenaltyListItem[];
}

type FeedbackState =
  | {
      variant: "success" | "error";
      message: string;
    }
  | null;

function penaltyReasonLabel(reason: AdminPenaltyListItem["reason"]) {
  return reason === "no_show" ? "No show" : "Cancelacion tardia";
}

function penaltyStatusBadge(status: AdminPenaltyListItem["status"]) {
  if (status === "pending") {
    return <Badge variant="warning">Pendiente</Badge>;
  }

  if (status === "paid") {
    return <Badge variant="success">Pagada</Badge>;
  }

  return <Badge variant="muted">Retirada</Badge>;
}

export function PenaltiesTable({ penalties }: PenaltiesTableProps) {
  const router = useRouter();
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const [isPending, startTransition] = useTransition();
  const [pendingPenaltyId, setPendingPenaltyId] = useState<string | null>(null);

  const handleWaive = (penaltyId: string) => {
    const reason = window.prompt(
      "Razon para retirar la penalizacion:",
      "Ajuste administrativo."
    );

    if (!reason) {
      return;
    }

    setPendingPenaltyId(penaltyId);
    setFeedback(null);

    startTransition(() => {
      void (async () => {
        const result = await waivePenalty({
          penaltyId,
          reason,
        });

        if (!result.success) {
          setFeedback({ variant: "error", message: result.error });
          setPendingPenaltyId(null);
          return;
        }

        setFeedback({
          variant: "success",
          message: "La penalizacion fue retirada correctamente.",
        });
        setPendingPenaltyId(null);
        router.refresh();
      })();
    });
  };

  if (penalties.length === 0) {
    return (
      <EmptyState
        title="No hay penalizaciones para estos filtros"
        description="Cuando aparezcan cancelaciones tardias o no-shows, podras resolverlos desde esta vista."
      />
    );
  }

  return (
    <div className="space-y-4">
      {feedback ? (
        <Alert
          variant={feedback.variant === "success" ? "success" : "error"}
          title={
            feedback.variant === "success"
              ? "Penalizacion actualizada"
              : "No pudimos actualizar"
          }
        >
          {feedback.message}
        </Alert>
      ) : null}

      <div className="panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-white/8">
            <thead className="bg-white/[0.02]">
              <tr className="text-left text-xs font-semibold uppercase tracking-[0.18em] text-[--text-muted]">
                <th className="px-5 py-4">Usuario</th>
                <th className="px-5 py-4">Cita</th>
                <th className="px-5 py-4">Motivo</th>
                <th className="px-5 py-4">Monto</th>
                <th className="px-5 py-4">Estado</th>
                <th className="px-5 py-4">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {penalties.map((penalty) => (
                <tr key={penalty.id} className="align-top">
                  <td className="px-5 py-4 text-sm leading-7 text-[--text-secondary]">
                    <span className="block font-semibold text-[--text-primary]">
                      {penalty.userName}
                    </span>
                    <span className="block">
                      {penalty.userPhone
                        ? formatPhone(penalty.userPhone)
                        : "Sin telefono"}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-sm leading-7 text-[--text-secondary]">
                    <span className="block font-semibold text-[--text-primary]">
                      {penalty.appointmentDate} · {penalty.appointmentTime}
                    </span>
                    <span className="block">{penalty.serviceName}</span>
                    <span className="block text-[--text-muted]">
                      {penalty.bookingRef}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <Badge variant="warning">{penaltyReasonLabel(penalty.reason)}</Badge>
                  </td>

                  <td className="px-5 py-4 text-sm font-semibold text-[--text-primary]">
                    {formatCurrency(penalty.amount, penalty.currency)}
                  </td>

                  <td className="px-5 py-4">
                    {penaltyStatusBadge(penalty.status)}
                  </td>

                  <td className="px-5 py-4">
                    {penalty.status === "pending" ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={isPending}
                        loading={pendingPenaltyId === penalty.id}
                        onClick={() => handleWaive(penalty.id)}
                      >
                        Retirar
                      </Button>
                    ) : (
                      <span className="text-sm text-[--text-muted]">
                        Sin acciones
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
