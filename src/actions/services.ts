"use server";

import { revalidateTag } from "next/cache";
import { auth } from "@/lib/auth";
import { db, services } from "@/lib/db";
import { eq } from "drizzle-orm";
import { logAudit } from "@/lib/utils/audit";
import { CreateServiceSchema, UpdateServiceSchema } from "@/lib/validations/service";
import type { ActionResult } from "@/types/api";

export async function createService(
  formData: FormData
): Promise<ActionResult<{ serviceId: string }>> {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return { success: false, error: "No autorizado." };
  }

  const parsed = CreateServiceSchema.safeParse({
    categoryId:      formData.get("categoryId") || undefined,
    name:            formData.get("name"),
    slug:            formData.get("slug"),
    description:     formData.get("description") || undefined,
    price:           Number(formData.get("price")),
    durationMinutes: Number(formData.get("durationMinutes")),
    isActive:        formData.get("isActive") === "true",
    sortOrder:       Number(formData.get("sortOrder")) || 0,
    imageUrl:        formData.get("imageUrl") || undefined,
  });

  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const [service] = await db
    .insert(services)
    .values({
      ...parsed.data,
      price: String(parsed.data.price),
    })
    .returning({ id: services.id });

  await logAudit({
    actorId:    session.user.id,
    action:     "service.create",
    entityType: "service",
    entityId:   service.id,
    afterState: parsed.data,
  });

  // Revalidate the services cache so the public page reflects the change
  revalidateTag("services", "global");

  return { success: true, data: { serviceId: service.id } };
}

export async function updateService(
  formData: FormData
): Promise<ActionResult<void>> {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return { success: false, error: "No autorizado." };
  }

  const parsed = UpdateServiceSchema.safeParse({
    id:              formData.get("id"),
    name:            formData.get("name") || undefined,
    description:     formData.get("description") || undefined,
    price:           formData.get("price") ? Number(formData.get("price")) : undefined,
    durationMinutes: formData.get("durationMinutes") ? Number(formData.get("durationMinutes")) : undefined,
    isActive:        formData.get("isActive") !== null ? formData.get("isActive") === "true" : undefined,
  });

  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const { id, price, ...rest } = parsed.data;
  // Drizzle requires price as string (numeric column)
  const setValues = price !== undefined
    ? { ...rest, price: String(price) }
    : rest;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await db.update(services).set(setValues as any).where(eq(services.id, id));

  await logAudit({
    actorId:    session.user.id,
    action:     "service.update",
    entityType: "service",
    entityId:   id,
    afterState: setValues,
  });

  revalidateTag("services", "global");
  return { success: true, data: undefined };
}

export async function deleteService(
  serviceId: string
): Promise<ActionResult<void>> {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return { success: false, error: "No autorizado." };
  }

  const [deleted] = await db
    .delete(services)
    .where(eq(services.id, serviceId))
    .returning();

  if (!deleted) {
    return { success: false, error: "Servicio no encontrado." };
  }

  await logAudit({
    actorId:     session.user.id,
    action:      "service.delete",
    entityType:  "service",
    entityId:    serviceId,
    beforeState: { name: deleted.name },
  });

  revalidateTag("services", "global");
  return { success: true, data: undefined };
}
