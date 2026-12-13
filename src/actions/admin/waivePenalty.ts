"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { waivePenaltyRecord } from "@/lib/penalties";
import { waivePenaltySchema } from "@/schemas/penalty";
import type { ActionResult } from "@/types/api";

export async function waivePenalty(
  input: unknown
): Promise<ActionResult<void>> {
  const session = await auth();

  if (!session?.user || session.user.role !== "admin") {
    return { success: false, error: "No autorizado." };
  }

  const parsed = waivePenaltySchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      error:
        parsed.error.issues[0]?.message ??
        "No pudimos validar la penalizacion.",
    };
  }

  try {
    await waivePenaltyRecord({
      penaltyId: parsed.data.penaltyId,
      waivedBy: session.user.id,
      reason: parsed.data.reason ?? "Ajuste administrativo.",
    });

    revalidatePath("/admin");
    revalidatePath("/admin/penalizaciones");
    revalidatePath("/admin/usuarios");
    revalidatePath("/cuenta/estado");

    return { success: true, data: undefined };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "No pudimos retirar la penalizacion.",
    };
  }
}
