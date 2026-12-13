import { Badge } from "@/components/ui/Badge";
import type { AppointmentStatus } from "@/constants/business";

interface StatusBadgeProps {
  status: AppointmentStatus;
}

const config: Record<AppointmentStatus, { label: string; variant: "success" | "warning" | "error" | "info" | "muted" }> = {
  booked:    { label: "Reservada",   variant: "warning" },
  completed: { label: "Completada",  variant: "info" },
  cancelled: { label: "Cancelada",   variant: "muted" },
  no_show:   { label: "No se presentó", variant: "error" },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const { label, variant } = config[status];
  return (
    <Badge variant={variant} aria-label={`Estado: ${label}`}>
      {label}
    </Badge>
  );
}
