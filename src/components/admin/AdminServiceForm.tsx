import { saveService } from "@/actions/admin/booking-admin";
import type { services } from "@/lib/db";
import { AdminMutation } from "./AdminMutation";

export function AdminServiceForm({ service }: { service?: typeof services.$inferSelect }) {
  return <AdminMutation action={saveService.bind(null, service?.id ?? null)} button={service ? "Guardar servicio" : "Crear servicio"} className="panel booking-panel max-w-2xl">
    <label className="booking-field">Nombre<input name="name" minLength={2} maxLength={255} required defaultValue={service?.name} /></label>
    <label className="booking-field">Descripción<textarea name="description" rows={3} maxLength={2000} defaultValue={service?.description ?? ""} /></label>
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="booking-field">Precio (MXN)<input name="price" type="number" min="0" max="99999999.99" step="0.01" required defaultValue={service?.price} /></label>
      <label className="booking-field">Orden<input name="sortOrder" type="number" min="0" max="9999" defaultValue={service?.sortOrder ?? 0} required /></label>
    </div>
    <label className="flex items-center gap-2"><input name="isActive" type="checkbox" defaultChecked={service?.isActive ?? true} /> Disponible para reservar</label>
    <p className="text-sm text-[--text-secondary]">Duración de la reservación: 60 minutos.</p>
  </AdminMutation>;
}
