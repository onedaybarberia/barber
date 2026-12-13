import { NextRequest } from "next/server";
import { handlers } from "@/lib/auth";
import { requestOrigin } from "@/lib/origin";

function withTrustedOrigin(handler: (request: NextRequest) => Promise<Response>) {
  return (request: NextRequest) => {
    const origin = requestOrigin(request);
    if (!origin) return new Response(null, { status: 400 });
    const url = new URL(origin);
    url.pathname = request.nextUrl.pathname;
    url.search = request.nextUrl.search;
    return handler(new NextRequest(url, request));
  };
}

export const GET = withTrustedOrigin(handlers.GET);
export const POST = withTrustedOrigin(handlers.POST);
