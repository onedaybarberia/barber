import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { parseEnv } from "node:util";
import { eq, sql } from "drizzle-orm";
import { appointments, barberProfiles, businessSettings, closeDb, db, services, users, workingHours } from "../src/lib/db";
import { BookingError, cancelPrivateBooking, databaseCode, editAdminBooking, getSchedule, listAdminBookings, readPrivateBooking, reserveBooking } from "../src/lib/booking";
import { addScheduleBlock, changeException, replaceWeeklyHours } from "../src/lib/schedule-admin";
import { takeRateLimit } from "../src/lib/request-security";
import { addDays, getBusinessToday } from "../src/lib/time";
import { POST } from "../src/app/api/reservaciones/route";
import { GET } from "../src/app/api/availability/route";

function databaseIdentity(connection: string) {
  const url = new URL(connection);
  return `${url.hostname.replace(/-pooler(?=\.)/, "")}:${url.port || "5432"}${decodeURIComponent(url.pathname)}`;
}

test("Reservas y agenda contra un PostgreSQL aislado", async (t) => {
  const testUrl = process.env.TEST_DATABASE_URL;
  assert.ok(testUrl, "Configura TEST_DATABASE_URL con una base de prueba migrada y vacía.");
  const configured = [process.env.DATABASE_URL, ...[".env", ".env.local"]
    .filter((file) => existsSync(file))
    .map((file) => parseEnv(readFileSync(file, "utf8")).DATABASE_URL)];
  const target = databaseIdentity(testUrl);
  assert.ok(!configured.some((url) => url && databaseIdentity(url) === target),
    "Usa una base de pruebas distinta de DATABASE_URL, incluso si cambia la cadena de conexión.");
  process.env.DATABASE_URL = testUrl;
  process.env.AUTH_SECRET = randomUUID();
  t.after(closeDb);
  const [existing] = await db.select({ total: sql<number>`count(*)::int` }).from(users);
  assert.equal(existing.total, 0, "Se requiere una base de pruebas vacía, sin usuarios.");
  const [{ id: actor }] = await db.insert(users).values({ email: "qa@example.invalid", fullName: "QA", role: "admin" }).returning({ id: users.id });
  const [{ id: barber }] = await db.insert(barberProfiles).values({ userId: actor }).returning({ id: barberProfiles.id });
  await db.insert(businessSettings).values({ businessName: "QA", cancellationWindowHours: 0, minAdvanceHours: 0, maxActiveBookingsByPhone: 2 });
  const weekly = Array.from({ length: 7 }, (_, dayOfWeek) => [
    { dayOfWeek, startTime: "10:00", endTime: "13:00" }, { dayOfWeek, startTime: "14:00", endTime: "18:00" },
  ]).flat();
  await db.insert(workingHours).values(weekly.map((hour) => ({ ...hour, barberId: barber })));
  const [service] = await db.insert(services).values({ name: "Corte QA", slug: "qa", price: "199.95", durationMinutes: 60 }).returning();
  const date = addDays(getBusinessToday(), 2);
  let sequence = 101;
  const input = (time: string) => ({ date, time, key: randomUUID(), serviceId: service.id, name: "Persona sintética", phone: `+525500000${sequence++}`, email: "" });
  const active = () => getSchedule(date, date).then(({ days }) => days[0]);

  await t.test("rechaza pasado, fuera de jornada, descanso, cierre y bloqueo", async () => {
    await assert.rejects(reserveBooking({ ...input("10:00"), date: addDays(getBusinessToday(), -1) }), BookingError);
    for (const time of ["09:00", "13:00", "17:30", "18:00", "10:30"]) await assert.rejects(reserveBooking(input(time)), BookingError);
    await changeException({ date, type: "closed", reason: "Festivo sintético" });
    assert.equal((await active()).status, "closed");
    await assert.rejects(reserveBooking(input("10:00")), BookingError);
    await changeException({ date, type: "custom_hours", startTime: "10:00", endTime: "19:00" });
    assert.equal((await active()).slots.some((slot) => slot.time === "18:00"), true);
    await changeException({ date, type: "remove" });
    const vacationStart = addDays(date, 4);
    const vacationEnd = addDays(vacationStart, 2);
    await changeException({ date: vacationStart, until: vacationEnd, type: "closed" });
    assert.deepEqual((await getSchedule(vacationStart, vacationEnd)).days.map(({ status }) => status), ["closed", "closed", "closed"]);
    await addScheduleBlock(actor, { date, from: "11:20", to: "12:00" });
    assert.equal((await active()).slots.find((slot) => slot.time === "11:00")?.status, "blocked");
    await assert.rejects(reserveBooking(input("11:00")), BookingError);
  });

  let reservation: Awaited<ReturnType<typeof reserveBooking>>;
  let storedId: string;
  await t.test("dos solicitudes concurrentes permiten una cita y el mismo intento devuelve la misma confirmación", async () => {
    const left = input("10:00"), right = input("10:00");
    const results = await Promise.allSettled([reserveBooking(left), reserveBooking(right)]);
    assert.equal(results.filter((row) => row.status === "fulfilled").length, 1);
    const loser = results.find((row) => row.status === "rejected");
    assert.ok(loser?.reason instanceof BookingError);
    const winner = results[0].status === "fulfilled" ? 0 : 1;
    const result = results[winner];
    assert.equal(result.status, "fulfilled");
    reservation = result.value;
    const original = winner ? right : left;
    const repeat = await reserveBooking(original);
    assert.deepEqual(repeat, { ...reservation, repeated: true });
    await assert.rejects(reserveBooking({ ...original, name: "Cambio inválido" }), BookingError);
    const [stored] = await db.select().from(appointments);
    storedId = stored.id;
    assert.equal(stored.totalPrice, "199.95");
    assert.equal(stored.paymentMethod, "cash");
    assert.equal(stored.paymentStatus, "unpaid");
    assert.equal(stored.clientId, null);
    assert.equal(stored.contactEmail, null);
    await assert.rejects(db.insert(appointments).values({ ...stored, id: randomUUID(), bookingKey: null, bookingRef: "QA-CONFLICT", externalReference: randomUUID() }), (error) => databaseCode(error) === "23P01");
  });

  await t.test("protege datos personales y maneja bloqueo/reprogramación/cancelación sin cambiar el precio", async () => {
    const unavailable = await GET(new Request(`http://localhost/api/disponibilidad?date=${date}`));
    assert.equal(unavailable.headers.get("cache-control"), "no-store");
    assert.doesNotMatch(await unavailable.text(), /Persona sintética|contactPhone|bookingRef|externalReference|internalNotes/i);
    assert.equal(await readPrivateBooking(reservation.token.slice(0, -2) + "xx"), null);
    assert.equal((await readPrivateBooking(reservation.token))?.price, "199.95");
    await assert.rejects(addScheduleBlock(actor, { date, from: "10:00", to: "11:00" }), BookingError);
    await assert.rejects(changeException({ date, type: "closed" }), BookingError);
    await assert.rejects(replaceWeeklyHours([]), BookingError);
    await db.update(services).set({ price: "230.00", name: "Corte actualizado" }).where(eq(services.id, service.id));

    const manual = await reserveBooking(input("14:00"), true);
    const [manualRow] = await listAdminBookings({ search: manual.bookingRef });
    assert.equal(manualRow.booking.totalPrice, "230.00");
    await assert.rejects(editAdminBooking(storedId, actor, { name: "QA", phone: "+525500000421", email: "", notes: "Notas QA", date, time: "14:00" }), BookingError);
    await editAdminBooking(storedId, actor, { name: "QA", phone: "+525500000421", email: "", notes: "Notas QA", date, time: "15:00" });
    const [changed] = await listAdminBookings({ id: storedId });
    assert.equal(changed.booking.totalPrice, "199.95");
    assert.equal(changed.booking.serviceSnapshot.name, "Corte QA");
    assert.equal(changed.booking.internalNotes, "Notas QA");
    assert.equal((await listAdminBookings({ search: "55 0000 0421" }))[0].booking.id, storedId);
    assert.equal((await active()).slots.find((slot) => slot.time === "10:00")?.status, "available");
    await cancelPrivateBooking(reservation.token);
    assert.equal((await readPrivateBooking(reservation.token))?.status, "cancelled");
    assert.equal((await active()).slots.find((slot) => slot.time === "15:00")?.status, "available");
    await editAdminBooking(manualRow.booking.id, actor, { paid: true });
    assert.equal((await listAdminBookings({ id: manualRow.booking.id }))[0].booking.paymentStatus, "paid");
  });

  await t.test("limita citas activas, rechaza orígenes externos y responde sin detalles ante una base caída", async () => {
    const quota = await Promise.all(Array.from({ length: 6 }, () => takeRateLimit("booking", "qa-address", 3, 15)));
    assert.equal(quota.filter(Boolean).length, 3);
    const first = input("10:00");
    await reserveBooking(first);
    await reserveBooking({ ...input("12:00"), phone: first.phone });
    await assert.rejects(reserveBooking({ ...input("17:00"), phone: first.phone }), (error) => error instanceof BookingError && error.status === 429);
    const invalid = await POST(new Request("http://localhost/api/reservaciones", { method: "POST", headers: { origin: "https://example.invalid" } }));
    assert.equal(invalid.status, 403);
    await closeDb();
    process.env.DATABASE_URL = "postgres://nobody:test@127.0.0.1:1/nonexistent";
    const failure = await GET(new Request(`http://localhost/api/disponibilidad?date=${date}`));
    assert.equal(failure.status, 503);
    assert.doesNotMatch(await failure.text(), /postgres|localhost|SELECT/i);
  });
});
