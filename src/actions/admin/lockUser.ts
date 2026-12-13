"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { manuallyLockUser } from "@/lib/enforcement";
import { lockUserSchema } from "@/schemas/penalty";
import type { ActionResult } from "@/types/api";

export async function lockUser(input: unknown): Promise<ActionResult<void>> {
  const session = await auth();

  if (!session?.user || session.user.role !== "admin") {
    return { success: false, error: "No autorizado." };
  }

  const parsed = lockUserSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      error:
        parsed.error.issues[0]?.message ??
        "No pudimos validar el bloqueo.",
    };
  }

  const updated = await manuallyLockUser(parsed.data);

  if (!updated) {
    return { success: false, error: "El usuario ya no existe." };
  }

  revalidatePath("/admin/usuarios");
  revalidatePath("/admin");

  return { success: true, data: undefined };
}
