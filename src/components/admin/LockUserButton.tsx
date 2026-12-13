"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { lockUser } from "@/actions/admin/lockUser";
import { unlockUser } from "@/actions/admin/unlockUser";
import { Button } from "@/components/ui/Button";

interface LockUserButtonProps {
  userId: string;
  isLocked: boolean;
}

export function LockUserButton({
  userId,
  isLocked,
}: LockUserButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleClick = () => {
    if (isLocked) {
      const confirmed = window.confirm(
        "Esto retirara el bloqueo manual del usuario. Deseas continuar?"
      );

      if (!confirmed) {
        return;
      }

      startTransition(() => {
        void (async () => {
          const result = await unlockUser({ userId });

          if (!result.success) {
            window.alert(result.error);
            return;
          }

          router.refresh();
        })();
      });

      return;
    }

    const reason = window.prompt(
      "Razón del bloqueo manual:",
      "Bloqueo administrativo temporal."
    );

    if (!reason) {
      return;
    }

    startTransition(() => {
      void (async () => {
        const result = await lockUser({ userId, reason });

        if (!result.success) {
          window.alert(result.error);
          return;
        }

        router.refresh();
      })();
    });
  };

  return (
    <Button
      type="button"
      size="sm"
      variant={isLocked ? "outline" : "danger"}
      disabled={isPending}
      loading={isPending}
      onClick={handleClick}
    >
      {isLocked ? "Desbloquear" : "Bloquear"}
    </Button>
  );
}
