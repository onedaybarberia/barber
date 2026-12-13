import assert from "node:assert/strict";
import { test } from "node:test";
import { bookingInput } from "../src/lib/booking-input";
import { canCancel } from "../src/lib/booking";
import { sameOrigin } from "../src/lib/request-security";
import { hoursForDay, monthRange, moveMonth, slotsForDay } from "../src/lib/schedule";
import { getBusinessDate, zonedTimeToUtc } from "../src/lib/time";

const date = "2026-12-03";
const now = new Date("2026-12-03T15:25:00Z");
const hours = [{ startTime: "10:30", endTime: "13:15" }, { startTime: "14:00", endTime: "16:00" }];
const context = { hours, appointments: [], blocks: [], minAdvanceHours: 2, advanceDays: 30, now };

test("America/Monterrey conserva día y hora al cruzar UTC", () => {
  assert.equal(getBusinessDate("2026-12-03T02:00:00Z"), "2026-12-02");
  assert.equal(zonedTimeToUtc(date, "11:00").toISOString(), "2026-12-03T17:00:00.000Z");
  assert.equal(monthRange("2028-02").to, "2028-02-29");
  assert.equal(moveMonth("2026-12", 1), "2027-01");
});

test("genera slots completos desde la apertura y respeta descansos y anticipación", () => {
  const result = slotsForDay(date, context);
  assert.deepEqual(result.slots.map(({ time, status }) => [time, status]), [
    ["10:30", "unavailable"], ["11:30", "available"], ["14:00", "available"], ["15:00", "available"],
  ]);
  for (const day of ["2026-12-02", "2027-02-01"]) assert.equal(slotsForDay(day, context).status, "unavailable");
  assert.equal(slotsForDay(date, { ...context, hours: [] }).status, "closed");
});

test("bloqueos parciales ocupan el slot y los extremos contiguos se pueden reservar", () => {
  const result = slotsForDay(date, { ...context, blocks: [
    { startAt: zonedTimeToUtc(date, "14:25"), endAt: zonedTimeToUtc(date, "15:00") },
  ] });
  assert.equal(result.slots.find((slot) => slot.time === "14:00")?.status, "blocked");
  assert.equal(result.slots.find((slot) => slot.time === "15:00")?.status, "available");
});

test("excepciones reemplazan el horario semanal, incluyendo festivos y aperturas especiales", () => {
  const weekly = [{ dayOfWeek: 4, startTime: "10:00", endTime: "20:00" }];
  assert.equal(hoursForDay(date, weekly).length, 1);
  assert.deepEqual(hoursForDay(date, weekly, { type: "closed", startTime: null, endTime: null }), []);
  assert.deepEqual(hoursForDay("2026-12-06", weekly, { type: "custom_hours", startTime: "13:00", endTime: "15:00" }), [{ startTime: "13:00", endTime: "15:00" }]);
});

test("normaliza contactos, acepta correo vacío y rechaza fechas/datos inválidos", () => {
  const input = { serviceId: "8c516a9f-a622-4cff-90ba-e083fc2b75b3", key: "8c516a9f-a622-4cff-90ba-e083fc2b75b4", date, time: "14:00", name: " Cliente de prueba ", phone: "55 0000 0020" };
  const result = bookingInput.parse(input);
  assert.equal(result.phone, "+525500000020");
  assert.equal(result.name, "Cliente de prueba");
  assert.equal(result.email, "");
  for (const bad of [{ date: "2026-02-30" }, { phone: "0000" }, { website: "bot" }, { email: "invalido" }, { time: "24:00" }]) {
    assert.equal(bookingInput.safeParse({ ...input, ...bad }).success, false);
  }
});

test("cancelación exige que la cita no haya iniciado y respeta el límite exacto", () => {
  assert.equal(canCancel(new Date(+now + 2 * 3_600_000), 2, now), true);
  assert.equal(canCancel(new Date(+now + 2 * 3_600_000 - 1), 2, now), false);
  assert.equal(canCancel(now, 0, now), false);
});

test("acepta el host recibido por Next y conserva la protección de origen", () => {
  const headers = { host: "127.0.0.1:3000", origin: "http://127.0.0.1:3000" };
  const url = "http://localhost:3000/api/reservaciones";
  assert.equal(sameOrigin(new Request(url, { headers })), true);
  assert.equal(sameOrigin(new Request(url, { headers: { ...headers, origin: "https://example.invalid" } })), false);
  assert.equal(sameOrigin(new Request(url, { headers: { ...headers, "sec-fetch-site": "cross-site" } })), false);
});
