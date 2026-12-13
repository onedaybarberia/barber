import Link from "next/link";
import { getBookingSettings } from "@/lib/booking";
import { updateShop } from "@/actions/admin/booking-admin";
import { AdminMutation } from "@/components/admin/AdminMutation";
import { siteConfig } from "@/config/site";

export const metadata = { title: "Configuración" };

export default async function ConfigurationPage() {
  const settings = await getBookingSettings();
  return <div className="space-y-5 max-w-4xl">
    <div className="flex flex-wrap items-end justify-between gap-3"><h1 className="text-4xl">Configuración</h1><Link className="booking-primary" href="/admin/configuracion/horarios">Horarios y excepciones</Link></div>
    <AdminMutation action={updateShop} button="Guardar configuración" className="panel booking-panel">
      <h2>Información de la barbería</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="booking-field">Nombre<input name="businessName" required maxLength={255} defaultValue={settings?.businessName ?? siteConfig.name} /></label>
        <label className="booking-field">Dirección<input name="addressLine1" maxLength={255} defaultValue={settings?.addressLine1} /></label>
        <label className="booking-field">Ciudad<input name="addressCity" maxLength={100} defaultValue={settings?.addressCity} /></label>
        <label className="booking-field">Estado<input name="addressState" maxLength={100} defaultValue={settings?.addressState} /></label>
        <label className="booking-field">Teléfono<input name="phone" type="tel" maxLength={20} defaultValue={settings?.phone} /></label>
        <label className="booking-field">Correo<input name="email" type="email" maxLength={255} defaultValue={settings?.email} /></label>
        <label className="booking-field">WhatsApp con código de país<input name="whatsappNumber" type="tel" maxLength={20} defaultValue={settings?.whatsappNumber ?? ""} /></label>
      </div>
      <h2>Reservas en America/Monterrey</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="booking-field">Anticipación mínima (horas)<input name="minAdvanceHours" type="number" required min="0" max="168" defaultValue={settings?.minAdvanceHours ?? 2} /></label>
        <label className="booking-field">Anticipación máxima (días)<input name="bookingAdvanceDays" type="number" required min="1" max="180" defaultValue={settings?.bookingAdvanceDays ?? 30} /></label>
        <label className="booking-field">Plazo de cancelación (horas)<input name="cancellationWindowHours" type="number" required min="0" max="168" defaultValue={settings?.cancellationWindowHours ?? 24} /></label>
        <label className="booking-field">Citas activas por teléfono<input name="maxActiveBookingsByPhone" type="number" required min="1" max="10" defaultValue={settings?.maxActiveBookingsByPhone ?? 2} /></label>
      </div>
    </AdminMutation>
  </div>;
}
