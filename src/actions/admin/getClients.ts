"use server";

import { getClientsForAdmin } from "@/lib/admin";
import { clientsFilterSchema } from "@/schemas/admin";
import type { ActionResult } from "@/types/api";

export async function getClients(
  input: unknown
): Promise<ActionResult<Awaited<ReturnType<typeof getClientsForAdmin>>>> {
  const parsed = clientsFilterSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      error:
        parsed.error.issues[0]?.message ??
        "No pudimos validar la búsqueda de clientes.",
    };
  }

  try {
    const clients = await getClientsForAdmin(parsed.data);
    return { success: true, data: clients };
  } catch {
    return {
      success: false,
      error: "No pudimos cargar el listado de clientes.",
    };
  }
}
