import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";

const testWidths = [375, 390, 768, 1024, 1440];
const login = "/auth/iniciar-sesion";
const serviceName = "Corte de prueba";

async function screenshot(page: Page, name: string) {
  const location = process.env.TEST_SCREENSHOTS_DIR;
  if (!location) return;
  await mkdir(location, { recursive: true });
  await page.screenshot({ path: join(location, name + ".png"), fullPage: true, animations: "disabled" });
}

async function fillContacts(page: Page, name: string, phone: string) {
  await page.getByLabel("Nombre completo").fill(name);
  await page.getByLabel("Teléfono", { exact: true }).fill(phone);
}

test("reserva sin cuenta, confirmación privada y administración real", async ({ page, browser, baseURL }) => {
  const email = process.env.TEST_ADMIN_EMAIL;
  const password = process.env.TEST_ADMIN_PASSWORD;
  expect(email && password, "Configura TEST_ADMIN_EMAIL y TEST_ADMIN_PASSWORD para el administrador de prueba.").toBeTruthy();
  await page.goto("/admin/agenda");
  await expect(page).toHaveURL(new RegExp(login));
  const denied = await page.request.post("/api/admin/reservaciones", { data: {} });
  expect(denied.status()).toBe(401);
  await page.getByLabel("Correo electrónico").fill(email!);
  await page.getByLabel("Contraseña").fill("una contraseña incorrecta");
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "No pudimos iniciar sesión" })).toBeVisible();
  await page.getByLabel("Correo electrónico").fill(email!);
  await page.getByLabel("Contraseña").fill(password!);
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await expect(page.getByRole("heading", { name: "Resumen de hoy" })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await page.goto("/admin/servicios");
  if (!(await page.getByText(serviceName, { exact: true }).count())) {
    await page.getByRole("link", { name: "Nuevo servicio" }).click();
    await page.getByLabel("Nombre", { exact: true }).fill(serviceName);
    await page.getByLabel("Precio (MXN)").fill("259.50");
    await page.getByRole("button", { name: "Crear servicio" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Servicio guardado" })).toBeVisible();
  }

  const customer = await browser.newContext({ baseURL, viewport: { width: 390, height: 880 }, acceptDownloads: true });
  try {
    const booking = await customer.newPage();
    const errors: string[] = [];
    booking.on("pageerror", (error) => errors.push(error.name));
    for (const width of testWidths) {
      await booking.setViewportSize({ width, height: 880 });
      await booking.goto("/reservar");
      await expect(booking.getByRole("heading", { name: "Resumen de la cita" })).toBeVisible();
      await expect(booking.getByText("Pago en persona", { exact: true }).first()).toBeVisible();
      expect(await booking.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `desbordamiento a ${width}px`).toBe(true);
      if (width === 390 || width === 1440) await screenshot(booking, `reservar-${width}`);
      if (width === 375) {
        const menu = booking.getByRole("button", { name: "Abrir menú" });
        await menu.press("Enter");
        await expect(booking.getByRole("navigation", { name: "Menú móvil" })).toBeVisible();
        await booking.locator("#mobile-navigation").getByRole("button", { name: "Cerrar menú" }).click();
      }
    }
    await booking.setViewportSize({ width: 390, height: 880 });
    await booking.getByLabel("Selecciona un servicio").selectOption({ label: `${serviceName} · $259.50` });
    const dates = booking.locator(".booking-day[data-status=available]");
    await expect(booking.locator(".booking-day").first()).toBeVisible();
    if (await dates.count() < 3) await booking.getByRole("button", { name: "Mes siguiente" }).click();
    await expect(dates.nth(2)).toBeEnabled();
    const date = (await dates.nth(2).getAttribute("data-date"))!;
    await dates.nth(2).press("Enter");
    const slots = booking.locator(".booking-slots button:enabled");
    await expect(slots.nth(2)).toBeEnabled();
    const start = (await slots.first().textContent())!;
    const second = (await slots.nth(1).textContent())!;
    const third = (await slots.nth(2).textContent())!;
    await slots.first().click();
    await fillContacts(booking, "Cliente sintético QA", "55 0000 1111");
    await booking.getByLabel("Correo electrónico (opcional)").fill("cliente@example.invalid");
    await booking.getByRole("button", { name: "Confirmar cita" }).click();
    await expect(booking.getByRole("heading", { name: "Cita confirmada" })).toBeVisible();
    const privatePath = new URL(booking.url()).pathname;
    const publicAvailability = await booking.request.get(`/api/disponibilidad?date=${date}`);
    expect(await publicAvailability.text()).not.toMatch(/cliente@example.invalid|Cliente sintético QA|bookingRef|internalNotes/);
    expect((await booking.request.get(privatePath + "x")).status()).toBe(404);
    const file = await booking.request.get(privatePath + "/calendario");
    expect(file.headers()["content-type"]).toMatch(/text\/calendar/);
    expect(await file.text()).toContain("BEGIN:VEVENT");
    await screenshot(booking, "confirmacion-390");
    booking.on("dialog", (dialog) => dialog.accept());
    await booking.getByRole("button", { name: "Cancelar cita" }).click();
    await expect(booking.getByRole("heading", { name: "Cita cancelada" })).toBeVisible();
    expect((await (await booking.request.get(`/api/disponibilidad?date=${date}`)).json()).days[0].slots.find((slot: { time: string }) => slot.time === start).status).toBe("available");

    await page.goto(`/admin/agenda?date=${date}&vista=dia`);
    await page.getByRole("link", { name: "Semana", exact: true }).click();
    await expect(page).toHaveURL(/vista=semana/);
    await page.getByRole("link", { name: "Mes", exact: true }).click();
    await expect(page).toHaveURL(/vista=mes/);
    await page.getByRole("link", { name: "Día", exact: true }).click();
    await expect(page).toHaveURL(/vista=dia/);
    await page.locator(`a[href="/admin/citas/nueva?date=${date}&time=${second}"]`).click();
    await page.getByLabel("Selecciona un servicio").selectOption({ label: `${serviceName} · $259.50` });
    await fillContacts(page, "Cita administrativa QA", "55 0000 2222");
    await page.getByRole("button", { name: "Confirmar cita" }).click();
    await expect(page.getByRole("link", { name: /Cita administrativa QA/ })).toBeVisible();
    await page.getByRole("link", { name: /Cita administrativa QA/ }).click();
    await page.getByLabel("Nueva fecha").fill(date);
    await page.getByLabel("Nueva hora").fill(third);
    await page.getByLabel("Notas internas").fill("Nota privada de prueba");
    await page.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(page.getByRole("status").first()).toContainText("Cambios guardados.");
    const updated = await (await page.request.get(`/api/disponibilidad?date=${date}`)).json();
    expect(updated.days[0].slots.find((slot: { time: string }) => slot.time === third).status).toBe("booked");
    expect(updated.days[0].slots.find((slot: { time: string }) => slot.time === second).status).toBe("available");

    await page.goto(`/admin/agenda?date=${date}`);
    for (const width of testWidths) {
      await page.setViewportSize({ width, height: 880 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `agenda a ${width}px`).toBe(true);
      if (width === 390 || width === 1440) await screenshot(page, `agenda-${width}`);
    }
    await expect(page.getByText("Cita administrativa QA", { exact: false }).first()).toBeVisible();
    await page.getByRole("button", { name: "Cerrar sesión" }).click();
    await expect(page).toHaveURL(new RegExp(login));
    expect((await page.context().cookies()).filter(({ name }) => name.includes("authjs.session-token"))).toHaveLength(0);
    await page.goto("/admin/citas");
    await expect(page).toHaveURL(new RegExp(login));
    expect((await booking.request.post("/api/payments/mercadopago/webhook", { data: {} })).status()).toBe(404);
    expect((await booking.request.post("/api/webhooks/mercadopago", { data: {} })).status()).toBe(404);
    expect(errors).toEqual([]);
  } finally {
    await customer.close();
  }
});
