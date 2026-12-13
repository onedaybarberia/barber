import { Badge } from "@/components/ui/Badge";

type AdminStatus = "booked" | "completed" | "cancelled" | "no_show";

interface StatusBadgeProps {
  status: AdminStatus;
}

const statusConfig: Record<
  AdminStatus,
  { label: string; variant: "warning" | "success" | "muted" | "error" }
> = {
  booked: {
    label: "Reservada",
    variant: "warning",
  },
  completed: {
    label: "Completada",
    variant: "success",
  },
  cancelled: {
    label: "Cancelada",
    variant: "muted",
  },
  no_show: {
    label: "No se presentó",
    variant: "error",
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status];

  return <Badge variant={config.variant}>{config.label}</Badge>;
}
