"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { manuallyUnlockUser } from "@/lib/enforcement";
import { unlockUserSchema } from "@/schemas/penalty";
import type { ActionResult } from "@/types/api";

export async function unlockUser(input: unknown): Promise<ActionResult<void>> {
  const session = await auth();

  if (!session?.user || session.user.role !== "admin") {
    return { success: false, error: "No autorizado." };
  }

  const parsed = unlockUserSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      error:
        parsed.error.issues[0]?.message ??
        "No pudimos validar el desbloqueo.",
    };
  }

  const updated = await manuallyUnlockUser(parsed.data);

  if (!updated) {
    return { success: false, error: "El usuario ya no existe." };
  }

  revalidatePath("/admin/usuarios");
  revalidatePath("/admin");
  revalidatePath("/cuenta/estado");

  return { success: true, data: undefined };
}
