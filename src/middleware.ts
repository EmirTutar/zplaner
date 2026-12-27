import createMiddleware from "next-intl/middleware";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { routing } from "@/i18n/routing";
import { resolveSignedOutLocale } from "@/i18n/resolve-locale";
import { allowLocalAuthSkip } from "@/modules/auth/local-dev";

const intlMiddleware = createMiddleware(routing);

const publicPrefixes = ["/en", "/de", "/tr"];

function hasSession(request: NextRequest) {
  return Boolean(
    request.cookies.get("authjs.session-token") ??
      request.cookies.get("__Secure-authjs.session-token"),
  );
}

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const localSkip = allowLocalAuthSkip(request.headers.get("host"));

  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/icons") ||
    pathname === "/manifest.webmanifest" ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  if (pathname === "/") {
    if (hasSession(request) || localSkip) {
      return NextResponse.next();
    }
    const locale = resolveSignedOutLocale(request.headers.get("accept-language"));
    return NextResponse.redirect(new URL(`/${locale}`, request.url));
  }

  if (publicPrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) {
    return intlMiddleware(request);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
