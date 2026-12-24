import { createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_SESSION_COOKIE = "daporbakes_admin_session";
export const ADMIN_SESSION_TTL_SECONDS = 60 * 60 * 12;

const localSessionSecret = "daporbakes-local-development-session-secret";

function getSessionSecret() {
  const secret = process.env.AUTH_SESSION_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === "production") throw new Error("AUTH_SESSION_SECRET must be configured.");
  return localSessionSecret;
}

function safeEqual(left: string, right: string) {
  const leftBytes = Buffer.from(left);
  const rightBytes = Buffer.from(right);
  return leftBytes.length === rightBytes.length && timingSafeEqual(leftBytes, rightBytes);
}

export function hasValidAdminCredentials(username: string, password: string) {
  const expectedUsername = process.env.ADMIN_USERNAME ?? "owner";
  const expectedPassword = process.env.ADMIN_PASSWORD ?? "owner";
  return safeEqual(username, expectedUsername) && safeEqual(password, expectedPassword);
}

export function createAdminSessionToken(username: string) {
  const payload = Buffer.from(JSON.stringify({
    username,
    expiresAt: Date.now() + ADMIN_SESSION_TTL_SECONDS * 1000,
  })).toString("base64url");
  const signature = createHmac("sha256", getSessionSecret()).update(payload).digest("base64url");
  return payload + "." + signature;
}

export function verifyAdminSessionToken(token: string | undefined) {
  if (!token) return false;
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra) return false;
  const expected = createHmac("sha256", getSessionSecret()).update(payload).digest();
  let received: Buffer;
  try {
    received = Buffer.from(signature, "base64url");
  } catch {
    return false;
  }
  if (received.length !== expected.length || !timingSafeEqual(received, expected)) return false;
  try {
    const decoded: unknown = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return !!decoded
      && typeof decoded === "object"
      && (decoded as { username?: unknown }).username === (process.env.ADMIN_USERNAME ?? "owner")
      && Number.isFinite((decoded as { expiresAt?: unknown }).expiresAt)
      && Number((decoded as { expiresAt: number }).expiresAt) > Date.now();
  } catch {
    return false;
  }
}
