import { auth } from "@/lib/auth";
import { bookingInput } from "@/lib/booking-input";
import { BookingError, databaseCode, reserveBooking } from "@/lib/booking";
import { sameOrigin } from "@/lib/request-security";

export async function POST(request: Request) {
  const session = await auth();
  if (session?.user?.role !== "admin") return Response.json({ error: "Inicia sesión." }, { status: 401 });
  if (!sameOrigin(request)) return Response.json({ error: "Solicitud no permitida." }, { status: 403 });
  try {
    const input = bookingInput.safeParse(await request.json());
    if (!input.success) return Response.json({ error: input.error.issues[0].message }, { status: 400 });
    const booking = await reserveBooking(input.data, true);
    return Response.json({ url: `/admin/citas?q=${booking.bookingRef}` }, { status: booking.repeated ? 200 : 201 });
  } catch (error) {
    if (error instanceof SyntaxError) return Response.json({ error: "Revisa los datos de la cita." }, { status: 400 });
    if (error instanceof BookingError) return Response.json({ error: error.message }, { status: error.status });
    console.error("No se pudo crear una cita administrativa.", { code: databaseCode(error) ?? "internal" });
    return Response.json({ error: "La agenda no respondió. Intenta de nuevo." }, { status: 503 });
  }
}
