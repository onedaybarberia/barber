import { Badge } from "@/components/ui/Badge";

interface UserStatusBadgeProps {
  status: "active" | "locked" | "suspended";
  isLocked: boolean;
  pendingPenalties: number;
}

export function UserStatusBadge({
  status,
  isLocked,
  pendingPenalties,
}: UserStatusBadgeProps) {
  if (isLocked || status === "locked") {
    return <Badge variant="error">Bloqueado</Badge>;
  }

  if (pendingPenalties > 0) {
    return <Badge variant="warning">Pendiente de regularizar</Badge>;
  }

  if (status === "suspended") {
    return <Badge variant="muted">Suspendido</Badge>;
  }

  return <Badge variant="success">Activo</Badge>;
}
