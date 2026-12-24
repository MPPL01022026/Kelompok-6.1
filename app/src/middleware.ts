import { NextRequest, NextResponse } from "next/server";

const sessionCookie = "daporbakes_admin_session";
const localSessionSecret = "daporbakes-local-development-session-secret";

function decodeBase64Url(value: string) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  const binary = atob(padded);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function hasValidSession(token: string | undefined) {
  if (!token) return false;
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra) return false;
  const secret = process.env.AUTH_SESSION_SECRET
    ?? (process.env.NODE_ENV === "development" ? localSessionSecret : "");
  if (!secret) return false;

  try {
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"],
    );
    const validSignature = await crypto.subtle.verify(
      "HMAC",
      key,
      decodeBase64Url(signature),
      new TextEncoder().encode(payload),
    );
    if (!validSignature) return false;

    const decoded: unknown = JSON.parse(new TextDecoder().decode(decodeBase64Url(payload)));
    if (!decoded || typeof decoded !== "object") return false;
    const data = decoded as { username?: unknown; expiresAt?: unknown };
    return data.username === (process.env.ADMIN_USERNAME ?? "owner")
      && typeof data.expiresAt === "number"
      && data.expiresAt > Date.now();
  } catch {
    return false;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/login" || pathname === "/api/auth/login" || pathname === "/api/auth/logout") {
    return NextResponse.next();
  }

  if (await hasValidSession(request.cookies.get(sessionCookie)?.value)) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Silakan masuk sebagai admin." }, { status: 401 });
  }

  return NextResponse.redirect(new URL("/login", request.url));
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg).*)"],
};
