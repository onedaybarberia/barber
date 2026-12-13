import Link from "next/link";
import { z } from "zod";
import { AdminMutation } from "@/components/admin/AdminMutation";
import { deleteScheduleBlock, saveBlock } from "@/actions/admin/booking-admin";
import { getSchedule, listAdminBookings } from "@/lib/booking";
import { dateField, timeField } from "@/lib/booking-input";
import { appointmentLabels, calendarLabel } from "@/lib/booking-format";
import { monthRange, moveMonth } from "@/lib/schedule";
import { addDays, getBusinessDate, getBusinessToday, getDayOfWeek, getTimeStringInZone } from "@/lib/time";

export const metadata = { title: "Agenda" };
const statuses = ["booked", "completed", "cancelled", "no_show"] as const;
const slotLabels = { booked: "Reservado", available: "Disponible", blocked: "Bloqueado", unavailable: "Fuera de reserva" };

export default async function AgendaPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const today = getBusinessToday();
  const date = dateField.safeParse(query.date).data ?? today;
  const view = z.enum(["dia", "semana", "mes"]).safeParse(query.vista).data ?? "dia";
  const filter = z.enum(statuses).safeParse(query.estado).data;
  const month = date.slice(0, 7);
  const week = addDays(date, -((getDayOfWeek(date) + 6) % 7));
  const range = view === "mes" ? monthRange(month) : view === "semana" ? { from: week, to: addDays(week, 6) } : { from: date, to: date };
  const [schedule, bookings] = await Promise.all([getSchedule(range.from, range.to), listAdminBookings({ ...range, status: filter })]);
  const blockTime = timeField.safeParse(query.bloquear).data;
  function href(newDate: string, newView = view) {
    return `/admin/agenda?${new URLSearchParams({ date: newDate, vista: newView, ...(filter ? { estado: filter } : {}) })}`;
  }
  function moved(offset: number) {
    return view === "mes" ? moveMonth(month, offset) + "-01" : addDays(date, offset * (view === "dia" ? 1 : 7));
  }
  return <div className="booking-admin-stack">
    <div className="flex flex-wrap items-end justify-between gap-3"><h1 className="text-4xl">Agenda</h1><Link className="booking-primary" href={`/admin/citas/nueva?date=${date}`}>Crear cita</Link></div>
    <div className="panel booking-panel space-y-4">
      <div className="flex flex-wrap gap-2" aria-label="Vista de agenda">
        {([["dia", "Día"], ["semana", "Semana"], ["mes", "Mes"]] as const).map(([key, label]) => <Link key={key} className={key === view ? "booking-primary" : "booking-secondary"} aria-current={key === view ? "page" : undefined} href={href(date, key)}>{label}</Link>)}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Link className="booking-secondary" href={href(moved(-1))} aria-label="Periodo anterior">‹</Link>
        <Link className="booking-secondary" href={href(today)}>Hoy</Link>
        <Link className="booking-secondary" href={href(moved(1))} aria-label="Periodo siguiente">›</Link>
        <strong className="capitalize">{calendarLabel(range.from, view === "mes" ? { month: "long", year: "numeric" } : { dateStyle: "long" })}{view === "semana" && ` a ${calendarLabel(range.to, { dateStyle: "long" })}`}</strong>
      </div>
      <form className="flex flex-wrap items-end gap-3">
        <input type="hidden" name="vista" value={view} />
        <label className="booking-field">Fecha<input name="date" type="date" defaultValue={date} required /></label>
        <label className="booking-field">Estado<select name="estado" defaultValue={filter ?? ""}><option value="">Todos</option>{statuses.map((key) => <option key={key} value={key}>{appointmentLabels[key]}</option>)}</select></label>
        <button className="booking-secondary">Ver agenda</button>
      </form>
    </div>
    <div className={view === "dia" ? "grid gap-4" : "booking-admin-calendar"}>
      {schedule.days.map((day) => {
        const rows = bookings.filter(({ booking }) => getBusinessDate(booking.startAt) === day.date);
        const blocks = schedule.blocks.filter((block) => block.date === day.date);
        return <section key={day.date} className="panel booking-panel min-w-0">
          <h2 className="capitalize"><Link className="booking-link" href={href(day.date, "dia")}>{calendarLabel(day.date, { weekday: "short", day: "numeric", month: "short" })}</Link></h2>
          {day.status === "closed" ? <p className="mt-2 text-sm">Cerrado</p> : <p className="mt-2 text-sm text-[--text-secondary]">
            {day.slots.filter(({ status }) => status === "available").length} disponibles · {day.slots.filter(({ status }) => status === "blocked").length} bloqueados
          </p>}
          {rows.length > 0 && <ul className="mt-3 space-y-2">{rows.map(({ booking, name }) =>
            <li key={booking.id} className="text-sm"><Link className="booking-link" href={`/admin/citas/${booking.id}`}>{getTimeStringInZone(booking.startAt)} · {name} · {booking.serviceSnapshot.name}</Link>
              <span className="block text-[--text-secondary]">{appointmentLabels[booking.status]}</span></li>)}</ul>}
          {view !== "mes" && <ul className="mt-3 space-y-2">
            {day.slots.map((slot) => <li key={slot.time} className="booking-slot-row">
              <span>{slot.time}–{slot.endTime}</span><span className="booking-status" data-status={slot.status}>{slotLabels[slot.status]}</span>
              {slot.status === "available" && <span className="flex flex-wrap gap-3">
                <Link className="booking-link" href={`/admin/citas/nueva?date=${day.date}&time=${slot.time}`}>Crear cita</Link>
                <Link className="booking-link" href={href(day.date, "dia") + `&bloquear=${slot.time}#bloqueos`}>Bloquear</Link>
              </span>}
            </li>)}
          </ul>}
          {view === "dia" && blocks.length > 0 && <div className="mt-4 space-y-3"><h3 className="text-xl">Bloqueos del día</h3>{blocks.map((block) =>
            <div key={block.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span>{block.startTime.slice(0, 5)}–{block.endTime.slice(0, 5)}</span>
              <AdminMutation action={deleteScheduleBlock.bind(null, block.id)} button="Retirar bloqueo" confirm="¿Retirar este bloqueo?" />
            </div>)}</div>}
        </section>;
      })}
    </div>
    {view === "dia" && <div id="bloqueos">
      <AdminMutation action={saveBlock} button="Bloquear horario" className="panel booking-panel">
        <h2>Bloquear horario</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="booking-field">Fecha<input type="date" name="date" defaultValue={date} required /></label>
          <label className="booking-field">Desde<input name="from" type="time" defaultValue={blockTime} /></label>
          <label className="booking-field">Hasta<input name="to" type="time" defaultValue={blockTime ? `${String(Number(blockTime.slice(0, 2)) + 1).padStart(2, "0")}:${blockTime.slice(3)}` : ""} /></label>
        </div>
        <label className="flex items-center gap-2"><input name="allDay" type="checkbox" /> Bloquear todo el día</label>
        <label className="booking-field">Motivo (opcional)<input name="reason" maxLength={300} /></label>
      </AdminMutation>
    </div>}
  </div>;
}
