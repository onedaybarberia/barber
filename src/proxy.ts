import { getToken } from "next-auth/jwt";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  const secret = process.env.AUTH_SECRET;
  if (secret) {
    const secureCookie = request.nextUrl.protocol === "https:" ||
      request.headers.get("x-forwarded-proto") === "https" ||
      Boolean((process.env.AUTH_URL ?? process.env.NEXTAUTH_URL)?.startsWith("https:"));
    const token = await getToken({ req: request, secret, secureCookie });
    if (token?.role === "admin" && token.status === "active") return NextResponse.next();
  }
  return NextResponse.redirect(new URL("/auth/iniciar-sesion", request.url));
}

export const config = {
  matcher: ["/cuenta/:path*", "/admin/:path*"],
};
