import { NextResponse } from "next/server";
import {
  createSessionToken,
  getAdminCredentials,
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      username?: string;
      password?: string;
    };

    const username = (body.username ?? "").trim();
    const password = (body.password ?? "").trim();
    const expected = getAdminCredentials();

    if (username !== expected.username || password !== expected.password) {
      return NextResponse.json(
        { error: "Username atau kata sandi tidak sesuai." },
        { status: 401 }
      );
    }

    const token = await createSessionToken(username);
    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
    return res;
  } catch {
    return NextResponse.json(
      { error: "Permintaan login tidak valid." },
      { status: 400 }
    );
  }
}
