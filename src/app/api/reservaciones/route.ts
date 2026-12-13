import { bookingInput } from "@/lib/booking-input";
import { BookingError, databaseCode, reserveBooking } from "@/lib/booking";
import { requestAddress, sameOrigin, takeRateLimit } from "@/lib/request-security";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return Response.json({ error: "Solicitud no permitida." }, { status: 403 });
  if (!request.headers.get("content-type")?.startsWith("application/json")) return Response.json({ error: "Formato no válido." }, { status: 415 });
  if (Number(request.headers.get("content-length")) > 8192) return Response.json({ error: "Solicitud demasiado grande." }, { status: 413 });
  try {
    if (!await takeRateLimit("booking", requestAddress(request.headers), 12, 15)) {
      return Response.json({ error: "Hiciste demasiadas solicitudes. Espera unos minutos." }, { status: 429 });
    }
    const text = await request.text();
    if (text.length > 8192) return Response.json({ error: "Solicitud demasiado grande." }, { status: 413 });
    const parsed = bookingInput.safeParse(JSON.parse(text));
    if (!parsed.success) return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
    const result = await reserveBooking(parsed.data);
    return Response.json({ bookingRef: result.bookingRef, url: `/reservar/cita/${result.token}` }, {
      status: result.repeated ? 200 : 201, headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    if (error instanceof SyntaxError) return Response.json({ error: "Revisa los datos de la cita." }, { status: 400 });
    if (error instanceof BookingError) return Response.json({ error: error.message }, { status: error.status });
    console.error("No se pudo reservar una cita.", { code: databaseCode(error) ?? "internal" });
    return Response.json({ error: "La agenda no respondió. Intenta de nuevo." }, { status: 503 });
  }
}
