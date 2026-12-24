import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ADMIN_SESSION_COOKIE, verifyAdminSessionToken } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!verifyAdminSessionToken(token)) {
    return NextResponse.json({ error: "Sesi admin tidak valid." }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }

  return NextResponse.json({
    username: process.env.ADMIN_USERNAME ?? "owner",
    role: "Owner",
  }, { headers: { "Cache-Control": "no-store" } });
}
