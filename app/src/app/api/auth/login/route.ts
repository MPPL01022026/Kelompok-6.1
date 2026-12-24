import { NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_TTL_SECONDS,
  createAdminSessionToken,
  hasValidAdminCredentials,
} from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Periksa nama pengguna dan kata sandi." }, { status: 400 });
  }

  const username = body && typeof body === "object" ? (body as { username?: unknown }).username : undefined;
  const password = body && typeof body === "object" ? (body as { password?: unknown }).password : undefined;
  if (typeof username !== "string" || typeof password !== "string" || !hasValidAdminCredentials(username, password)) {
    return NextResponse.json({ error: "Nama pengguna atau kata sandi tidak cocok." }, { status: 401 });
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set(ADMIN_SESSION_COOKIE, createAdminSessionToken(username), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ADMIN_SESSION_TTL_SECONDS,
  });
  return response;
}
