"use client";

import { ROUTES } from "@/constants/routes";
import { Button } from "@/components/ui/Button";
import { RiAddLine } from "react-icons/ri";

export function AdminTopbar() {
  return (
    <div className="h-14 flex items-center justify-between px-6 border-b border-[--surface-border] bg-[--surface-raised] shrink-0">
      <div className="text-sm text-[--text-secondary]">
        {/* Phase 2: Breadcrumb component */}
      </div>
      <div className="flex items-center gap-3">
        {/* Quick walk-in block button — the most time-critical admin action */}
        <a href={ROUTES.ADMIN.NEW_BLOCK}>
          <Button variant="primary" size="sm">
            <RiAddLine className="w-4 h-4" aria-hidden="true" />
            Bloquear horario
          </Button>
        </a>
        {/* Phase 2: UserMenu with sign out */}
      </div>
    </div>
  );
}
