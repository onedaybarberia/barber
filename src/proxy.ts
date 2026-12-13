import { getToken } from "next-auth/jwt";
import { NextResponse, type NextRequest } from "next/server";
import { requestOrigin } from "@/lib/origin";

export async function proxy(request: NextRequest) {
  const origin = requestOrigin(request);
  if (!origin) return new NextResponse(null, { status: 400 });

  const url = new URL(origin);
  const headers = new Headers(request.headers);
  // Auth.js server actions use the forwarded authority to construct their callback URL.
  headers.set("host", url.host);
  headers.set("x-forwarded-host", url.host);
  headers.set("x-forwarded-proto", url.protocol.slice(0, -1));
  const next = () => NextResponse.next({ request: { headers } });
  if (request.nextUrl.pathname.startsWith("/auth/")) return next();

  const secret = process.env.AUTH_SECRET;
  if (secret) {
    const token = await getToken({ req: request, secret, secureCookie: url.protocol === "https:" });
    if (token?.role === "admin" && token.status === "active") return next();
  }
  return NextResponse.redirect(new URL("/auth/iniciar-sesion", origin));
}

export const config = {
  matcher: ["/cuenta/:path*", "/admin/:path*", "/auth/:path*"],
};
