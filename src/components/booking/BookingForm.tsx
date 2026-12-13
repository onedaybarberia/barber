"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getDayOfWeek } from "@/lib/time";
import { moveMonth, type DayAvailability } from "@/lib/schedule";
import { calendarLabel, formatBookingPrice } from "@/lib/booking-format";

type Service = { id: string; name: string; description: string | null; price: string };
type Calendar = { month: string; days: DayAvailability[]; error?: string };
const weekdayLabels = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const dayLabels = { available: "Disponible", full: "Sin horarios", closed: "Cerrado", unavailable: "Fuera del periodo de reserva" };

export function BookingForm({ services, today, maxDate, cancellationHours, initialDate = today, initialTime = "", admin = false }: {
  services: Service[]; today: string; maxDate: string; cancellationHours?: number; initialDate?: string; initialTime?: string; admin?: boolean;
}) {
  const router = useRouter();
  const [serviceId, setService] = useState("");
  const [month, setMonth] = useState(initialDate.slice(0, 7));
  const [date, setDate] = useState(initialDate);
  const [time, setTime] = useState(initialTime);
  const [calendar, setCalendar] = useState<Calendar>();
  const [revision, refresh] = useState(0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const attempt = useRef<{ fingerprint: string; key: string }>(null);
  const submitting = useRef(false);
  const service = services.find((item) => item.id === serviceId);
  const days = calendar?.month === month ? calendar.days : undefined;
  const selected = days?.find((day) => day.date === date);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/disponibilidad?month=${month}`, { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error();
        const responseBody = await response.json() as { days: DayAvailability[] };
        setCalendar({ month, days: responseBody.days });
      })
      .catch(() => {
        if (!controller.signal.aborted) setCalendar({ month, days: [], error: "No pudimos cargar la disponibilidad." });
      });
    return () => controller.abort();
  }, [month, revision]);

  function navigateMonth(offset: number) {
    const next = moveMonth(month, offset);
    setMonth(next);
    setDate("");
    setTime("");
    setError("");
  }

  async function reserve(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const form = new FormData(event.currentTarget);
    const values = { serviceId, date, time, name: form.get("name"), phone: form.get("phone"), email: form.get("email"), website: form.get("website") };
    const fingerprint = JSON.stringify(values);
    if (attempt.current?.fingerprint !== fingerprint) attempt.current = { fingerprint, key: crypto.randomUUID() };
    setError("");
    setPending(true);
    submitting.current = true;
    try {
      const response = await fetch(admin ? "/api/admin/reservaciones" : "/api/reservaciones", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, key: attempt.current.key }),
      });
      const result = await response.json() as { url?: string; error?: string };
      if (!response.ok || !result.url) {
        if (response.status === 409 && result.error?.includes("horario")) { setTime(""); refresh((value) => value + 1); }
        setError(result.error ?? "No pudimos confirmar la cita.");
        return;
      }
      router.replace(result.url);
    } catch {
      setError("No pudimos confirmar la cita. Intenta de nuevo.");
    } finally {
      setPending(false);
      submitting.current = false;
    }
  }

  return <form onSubmit={reserve} className="booking-layout">
    <div className="booking-main min-w-0">
      <section className="panel booking-panel">
        <h2>Servicio</h2>
        <label className="booking-field">Selecciona un servicio
          <select required value={serviceId} onChange={(event) => setService(event.target.value)}>
            <option value="">Elige un servicio</option>
            {services.map((item) => <option key={item.id} value={item.id}>{item.name} · {formatBookingPrice(item.price)}</option>)}
          </select>
        </label>
        {service?.description && <p className="mt-3 text-sm text-[--text-secondary]">{service.description}</p>}
      </section>
      <section className="panel booking-panel">
        <h2>Fecha y horario</h2>
        <div className="booking-month">
          <button type="button" className="booking-secondary" aria-label="Mes anterior" onClick={() => navigateMonth(-1)} disabled={month <= today.slice(0, 7)}>‹</button>
          <strong aria-live="polite" className="capitalize">{calendarLabel(month + "-01", { month: "long", year: "numeric" })}</strong>
          <button type="button" className="booking-secondary" aria-label="Mes siguiente" onClick={() => navigateMonth(1)} disabled={month >= maxDate.slice(0, 7)}>›</button>
        </div>
        {calendar?.month === month && calendar.error ? <div role="alert" className="space-y-3"><p>{calendar.error}</p><button type="button" className="booking-secondary" onClick={() => refresh((value) => value + 1)}>Volver a cargar</button></div>
          : !days ? <p role="status" className="booking-calendar-loading">Cargando disponibilidad…</p>
          : <div className="booking-days" aria-label="Disponibilidad del mes">
            {weekdayLabels.map((d) => <span className="text-xs text-center text-[--text-secondary]" key={d}>{d}</span>)}
            {Array.from({ length: (getDayOfWeek(month + "-01") + 6) % 7 }, (_, index) => <span key={index} />)}
            {days.map((day) => <button key={day.date} type="button" data-status={day.status} data-date={day.date}
              className="booking-day" aria-current={day.date === today ? "date" : undefined} aria-pressed={date === day.date}
              aria-label={`${calendarLabel(day.date, { day: "numeric", month: "long" })}, ${dayLabels[day.status]}`}
              disabled={day.status !== "available"}
              onClick={() => { setDate(day.date); setTime(""); setError(""); }}>{Number(day.date.slice(-2))}</button>)}
          </div>}
        <p className="mt-3 text-xs text-[--text-secondary]">Horario de Monterrey. Los días cerrados y sin horarios aparecen deshabilitados.</p>
        {selected && <div className="mt-5">
          <p className="mb-2 text-sm font-semibold">Horarios del {calendarLabel(date, { day: "numeric", month: "long" })}</p>
          {selected.slots.some((slot) => slot.status === "available") ? <div className="booking-slots">
            {selected.slots.map((slot) => <button key={slot.time} type="button" disabled={slot.status !== "available"} aria-pressed={time === slot.time} className="booking-secondary"
              aria-label={slot.status === "available" ? slot.time : `${slot.time}, no disponible`}
              onClick={() => { setTime(slot.time); setError(""); }}>{slot.time}</button>)}
          </div> : <p className="text-sm text-[--text-secondary]">Elige otro día para ver horarios disponibles.</p>}
        </div>}
      </section>
      <section className="panel booking-panel">
        <h2>Datos de contacto</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="booking-field">Nombre completo<input name="name" autoComplete="name" required minLength={2} maxLength={180} /></label>
          <label className="booking-field">Teléfono<input type="tel" name="phone" required autoComplete="tel" minLength={10} maxLength={23} /></label>
          <label className="booking-field sm:col-span-2">Correo electrónico (opcional)<input name="email" type="email" autoComplete="email" maxLength={255} /></label>
        </div>
        <div hidden aria-hidden="true"><label>Sitio web<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
        {!admin && <p className="mt-3 text-sm text-[--text-secondary]">Usaremos tus datos para gestionar la cita. Consulta el <Link href="/politicas/privacidad" className="underline">aviso de privacidad</Link>.</p>}
      </section>
    </div>
    <section className="panel booking-panel booking-summary">
      <h2>Resumen de la cita</h2>
      <dl className="booking-facts">
        <div><dt>Servicio</dt><dd>{service?.name ?? "Por seleccionar"}</dd></div>
        <div><dt>Fecha</dt><dd>{date ? calendarLabel(date, { day: "numeric", month: "long", year: "numeric" }) : "Por seleccionar"}</dd></div>
        <div><dt>Hora</dt><dd>{time || "Por seleccionar"}</dd></div>
        <div><dt>Duración</dt><dd>60 minutos</dd></div>
        <div><dt>Total</dt><dd>{service ? formatBookingPrice(service.price) + " MXN" : "—"}</dd></div>
        <div><dt>Método de pago</dt><dd>Pago en persona</dd></div>
      </dl>
      {!admin && cancellationHours !== undefined && <p className="mt-3 text-sm text-[--text-secondary]">Puedes cancelar desde tu enlace {cancellationHours ? `hasta ${cancellationHours} h antes de la cita` : "antes de que empiece la cita"}.</p>}
      {error && <p className="booking-error" role="alert">{error}</p>}
      <button className="booking-primary mt-5 w-full" disabled={pending || !service || !selected?.slots.some((slot) => slot.time === time && slot.status === "available")}>
        {pending ? "Confirmando…" : "Confirmar cita"}
      </button>
    </section>
  </form>;
}
