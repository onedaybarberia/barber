import Link from "next/link";
import { AdminMutation } from "@/components/admin/AdminMutation";
import { readScheduleSettings } from "@/lib/schedule-admin";
import { updateException, updateWeeklyHours } from "@/actions/admin/booking-admin";
import { getBusinessToday } from "@/lib/time";

export const metadata = { title: "Horarios y excepciones" };
const weekdays = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

export default async function HoursPage() {
  const { hours, exceptions } = await readScheduleSettings();
  const today = getBusinessToday();
  return <div className="space-y-5 max-w-4xl">
    <Link className="booking-link" href="/admin/configuracion">Volver a configuración</Link>
    <h1 className="text-4xl">Horarios y excepciones</h1>
    <AdminMutation action={updateWeeklyHours} button="Guardar horario semanal" className="panel booking-panel">
      <h2>Horario semanal</h2>
      <p className="text-sm text-[--text-secondary]">Deja el día en blanco para cerrar. Divide una jornada en tramos para dejar descansos.</p>
      {[1, 2, 3, 4, 5, 6, 0].map((day) => {
        const ranges = hours.filter(({ dayOfWeek }) => dayOfWeek === day);
        return <fieldset className="border-t border-white/10 py-3" key={day}><legend className="pt-3 font-semibold">{weekdays[day]}</legend>
          <div className="grid gap-2 sm:grid-cols-2">{Array.from({ length: Math.min(12, Math.max(3, ranges.length + 1)) }, (_, index) =>
            <div className="grid grid-cols-2 gap-2" key={index}>
              <label className="booking-field">Desde {index + 1}<input type="time" name={`start-${day}`} defaultValue={ranges[index]?.startTime.slice(0, 5)} /></label>
              <label className="booking-field">Hasta {index + 1}<input type="time" name={`end-${day}`} defaultValue={ranges[index]?.endTime.slice(0, 5)} /></label>
            </div>)}</div>
        </fieldset>;
      })}
    </AdminMutation>
    <AdminMutation action={updateException} button="Guardar excepción" className="panel booking-panel">
      <h2>Festivos, vacaciones y horarios especiales</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="booking-field">Fecha<input type="date" name="date" required min={today} defaultValue={today} /></label>
        <label className="booking-field">Tipo<select name="type"><option value="closed">Día cerrado</option><option value="custom_hours">Horario especial</option></select></label>
        <label className="booking-field sm:col-span-2">Último día de cierre (opcional, para vacaciones)<input type="date" name="until" min={today} /></label>
        <label className="booking-field">Apertura especial<input type="time" name="from" /></label>
        <label className="booking-field">Cierre especial<input type="time" name="to" /></label>
        <label className="booking-field sm:col-span-2">Motivo (opcional)<input name="reason" maxLength={300} /></label>
      </div>
    </AdminMutation>
    {exceptions.length > 0 && <div className="panel booking-panel">
      <h2>Próximas excepciones</h2>
      <ul className="space-y-3">{exceptions.map((item) => <li key={item.id} className="flex flex-wrap justify-between gap-3 py-2">
        <span>{item.date} · {item.type === "closed" ? "Cerrado" : `${item.startTime?.slice(0, 5)}–${item.endTime?.slice(0, 5)}`}{item.reason && ` · ${item.reason}`}</span>
        <AdminMutation action={updateException} button="Retirar excepción" confirm="¿Retirar esta excepción?">
          <input type="hidden" name="date" value={item.date} /><input type="hidden" name="type" value="remove" />
        </AdminMutation>
      </li>)}</ul>
    </div>}
  </div>;
}
