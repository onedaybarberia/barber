"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/guards";
import { contactInput, dateField, timeField } from "@/lib/booking-input";
import { BookingError, databaseCode, editAdminBooking } from "@/lib/booking";
import { addScheduleBlock, changeException, removeScheduleBlock, replaceWeeklyHours, saveBookingSettings, type WeeklyHours } from "@/lib/schedule-admin";
import { db, services } from "@/lib/db";
import { getBusinessToday, timeToMinutes } from "@/lib/time";

function value(form: FormData, name: string) { return String(form.get(name) ?? "").trim(); }

function refreshPages() {
  for (const path of ["/admin", "/admin/agenda", "/admin/citas", "/admin/configuracion", "/admin/configuracion/horarios", "/admin/servicios", "/servicios", "/reservar"]) revalidatePath(path);
}

function issue(error: unknown) {
  if (error instanceof BookingError) return error.message;
  if (error instanceof z.ZodError) return error.issues[0].message;
  console.error("No se pudo guardar un cambio de agenda.", { code: databaseCode(error) ?? "internal" });
  return "No pudimos guardar el cambio. Intenta de nuevo.";
}

export async function updateAppointment(id: string, _state: string, form: FormData) {
  const session = await requireAdmin();
  try {
    z.uuid().parse(id);
    const operation = value(form, "operation");
    if (operation === "status") {
      await editAdminBooking(id, session.user.id, { status: z.enum(["completed", "cancelled", "no_show"]).parse(value(form, "status")) });
    } else if (operation === "payment") {
      await editAdminBooking(id, session.user.id, { paid: z.enum(["paid", "unpaid"]).parse(value(form, "payment")) === "paid" });
    } else {
      const contact = contactInput.parse({ name: value(form, "name"), phone: value(form, "phone"), email: value(form, "email") });
      const notes = z.string().max(2000, "Las notas no pueden superar 2,000 caracteres.").parse(value(form, "notes"));
      const day = value(form, "date");
      const hour = value(form, "time");
      if (Boolean(day) !== Boolean(hour)) throw new BookingError("Indica fecha y hora para reprogramar.");
      await editAdminBooking(id, session.user.id, { ...contact, notes, date: day ? dateField.parse(day) : undefined, time: hour ? timeField.parse(hour) : undefined });
    }
    revalidatePath(`/admin/citas/${id}`);
    refreshPages();
    return "Cambios guardados.";
  } catch (error) {
    return issue(error);
  }
}

function checkedHours(startTime: string, endTime: string) {
  timeField.parse(startTime);
  if (endTime !== "24:00") timeField.parse(endTime);
  if (timeToMinutes(endTime) - timeToMinutes(startTime) < 60) throw new BookingError("Cada jornada debe admitir al menos un slot de 60 minutos.");
  return { startTime, endTime };
}

export async function updateWeeklyHours(_state: string, form: FormData) {
  await requireAdmin();
  try {
    const hours: WeeklyHours[] = [];
    for (let day = 0; day < 7; day++) {
      const starts = form.getAll(`start-${day}`);
      const ends = form.getAll(`end-${day}`);
      if (starts.length !== ends.length || starts.length > 12) throw new BookingError("El horario semanal no es válido.");
      const ranges = starts.map((start, index) => [String(start), String(ends[index])]).filter(([start, end]) => start || end)
        .map(([start, end]) => checkedHours(start, end)).sort((a, b) => a.startTime.localeCompare(b.startTime));
      if (ranges.some((range, index) => index > 0 && range.startTime < ranges[index - 1].endTime)) throw new BookingError("Los horarios de un mismo día no pueden empalmarse.");
      hours.push(...ranges.map((range) => ({ ...range, dayOfWeek: day })));
    }
    await replaceWeeklyHours(hours);
    refreshPages();
    return "Horario semanal guardado.";
  } catch (error) { return issue(error); }
}

export async function updateException(_state: string, form: FormData) {
  await requireAdmin();
  try {
    const date = dateField.parse(value(form, "date"));
    const type = z.enum(["remove", "closed", "custom_hours"]).parse(value(form, "type"));
    if (date < getBusinessToday()) throw new BookingError("Selecciona hoy o una fecha futura.");
    const reason = z.string().max(300).parse(value(form, "reason"));
    const until = type === "closed" && value(form, "until") ? dateField.parse(value(form, "until")) : undefined;
    const hours = type === "custom_hours" ? checkedHours(value(form, "from"), value(form, "to")) : {};
    await changeException({ date, until, type, reason, ...hours });
    refreshPages();
    return type === "remove" ? "Excepción retirada." : "Excepción guardada.";
  } catch (error) { return issue(error); }
}

export async function saveBlock(_state: string, form: FormData) {
  const session = await requireAdmin();
  try {
    const date = dateField.parse(value(form, "date"));
    const from = form.get("allDay") ? "00:00" : timeField.parse(value(form, "from"));
    const to = form.get("allDay") ? "24:00" : timeField.parse(value(form, "to"));
    if (to <= from) throw new BookingError("La hora de cierre debe ser posterior al inicio.");
    const reason = z.string().max(300).parse(value(form, "reason"));
    await addScheduleBlock(session.user.id, { date, from, to, reason });
    refreshPages();
    return "Horario bloqueado.";
  } catch (error) { return issue(error); }
}

export async function deleteScheduleBlock(id: string) {
  await requireAdmin();
  try {
    await removeScheduleBlock(z.uuid().parse(id));
    refreshPages();
    return "Bloqueo retirado.";
  } catch (error) { return issue(error); }
}

export async function updateShop(_state: string, form: FormData) {
  await requireAdmin();
  try {
    const getInt = (key: string, min: number, max: number) => z.string().regex(/^\d+$/, "Escribe un límite válido.").transform(Number).pipe(z.number().int().min(min).max(max)).parse(value(form, key));
    const email = value(form, "email");
    const whatsapp = value(form, "whatsappNumber").replace(/[\s()+-]/g, "");
    if (whatsapp && !/^[1-9]\d{9,14}$/.test(whatsapp)) throw new BookingError("Agrega el código de país al WhatsApp.");
    await saveBookingSettings({
      businessName: z.string().min(2).max(255).parse(value(form, "businessName")),
      addressLine1: z.string().max(255).parse(value(form, "addressLine1")),
      addressCity: z.string().max(100).parse(value(form, "addressCity")),
      addressState: z.string().max(100).parse(value(form, "addressState")),
      phone: z.string().max(20).regex(/^[+()\d -]*$/).parse(value(form, "phone")),
      email: email ? z.email().max(255).parse(email) : "",
      whatsappNumber: whatsapp || null,
      minAdvanceHours: getInt("minAdvanceHours", 0, 168),
      bookingAdvanceDays: getInt("bookingAdvanceDays", 1, 180),
      cancellationWindowHours: getInt("cancellationWindowHours", 0, 168),
      maxActiveBookingsByPhone: getInt("maxActiveBookingsByPhone", 1, 10),
    });
    refreshPages();
    return "Configuración guardada.";
  } catch (error) { return issue(error); }
}

export async function saveService(id: string | null, _state: string, form: FormData) {
  await requireAdmin();
  try {
    const name = z.string().min(2, "Escribe un nombre para el servicio.").max(255).parse(value(form, "name"));
    const price = z.string().regex(/^\d{1,8}(?:\.\d{1,2})?$/, "Escribe un precio válido en pesos.").parse(value(form, "price"));
    const sortOrder = z.coerce.number().int().min(0).max(9999).parse(value(form, "sortOrder"));
    const description = z.string().max(2000).parse(value(form, "description"));
    const values = { name, price, sortOrder, description: description || null, isActive: form.get("isActive") === "on", durationMinutes: 60, updatedAt: new Date() };
    if (id) {
      const [updated] = await db.update(services).set(values).where(eq(services.id, z.uuid().parse(id))).returning({ id: services.id });
      if (!updated) throw new BookingError("Servicio no encontrado.", 404);
    } else {
      await db.insert(services).values({ ...values, slug: `servicio-${crypto.randomUUID()}` });
    }
    refreshPages();
    return "Servicio guardado.";
  } catch (error) { return issue(error); }
}
