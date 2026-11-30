import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const method = request.method;

  // 1. Always public: respondent survey pages (/s/[id]) — ZERO login required
  if (pathname.startsWith("/s/")) {
    return NextResponse.next();
  }

  // 2. Always public: login page and auth endpoints
  if (pathname === "/login" || pathname.startsWith("/api/auth/")) {
    if (pathname === "/login") {
      const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
      const session = await verifySessionToken(token);
      if (session.valid) {
        return NextResponse.redirect(new URL("/surveys", request.url));
      }
    }
    return NextResponse.next();
  }

  // 3. Public respondent API endpoints (GET active survey & POST response)
  if (
    method === "GET" &&
    /^\/api\/surveys\/[^/]+$/.test(pathname)
  ) {
    return NextResponse.next();
  }
  if (
    method === "POST" &&
    /^\/api\/surveys\/[^/]+\/responses$/.test(pathname)
  ) {
    return NextResponse.next();
  }

  // 4. Everything else is Admin Internal — require valid session cookie
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);

  if (!session.valid) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        { error: "Autentikasi admin diperlukan." },
        { status: 401 }
      );
    }
    const loginUrl = new URL("/login", request.url);
    const target = `${pathname}${search}`;
    if (target && target !== "/") {
      loginUrl.searchParams.set("next", target);
    }
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
