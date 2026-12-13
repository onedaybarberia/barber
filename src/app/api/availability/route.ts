import { getSchedule, databaseCode } from "@/lib/booking";
import { dateField, monthField } from "@/lib/booking-input";
import { monthRange } from "@/lib/schedule";

const headers = { "Cache-Control": "no-store" };

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const month = monthField.safeParse(query.get("month"));
  const day = dateField.safeParse(query.get("date"));
  if (!month.success && !day.success) return Response.json({ error: "Fecha inválida." }, { status: 400, headers });
  const range = month.success ? monthRange(month.data) : { from: day.data!, to: day.data! };
  try {
    const { days } = await getSchedule(range.from, range.to);
    return Response.json({ days }, { headers });
  } catch (error) {
    console.error("No se pudo consultar la disponibilidad.", { code: databaseCode(error) ?? "internal" });
    return Response.json({ error: "No pudimos consultar la agenda. Intenta de nuevo." }, { status: 503, headers });
  }
}
