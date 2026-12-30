import { cookies } from "next/headers";
import { NextRequest } from "next/server";

export const ADMIN_COOKIE_NAME = "hv_admin_session";

function getAdminPasskey(): string {
  return process.env.ADMIN_PASSKEY || "harivastra2026";
}

function getSigningSecret(): string {
  return process.env.ADMIN_SESSION_SECRET || `${getAdminPasskey()}_hv_secret_v1`;
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function signPayload(payload: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(getSigningSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(payload)
  );
  return toHex(new Uint8Array(sig));
}

function constantTimeEq(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function createAdminSessionCookie(): Promise<void> {
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 7; // 7 days
  const payload = `admin:${exp}`;
  const sig = await signPayload(payload);
  const token = `${exp}.${sig}`;

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(exp),
  });
}

export async function destroyAdminSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
}

export async function verifyAdminPasskey(candidate: string): Promise<boolean> {
  return constantTimeEq(candidate, getAdminPasskey());
}

export async function isAdminAuthorized(req?: NextRequest): Promise<boolean> {
  // 1. Check HttpOnly signed session cookie (preferred)
  let token = req?.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) {
    const cookieStore = await cookies();
    token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  }

  if (token) {
    const dot = token.indexOf(".");
    if (dot > 0) {
      const expStr = token.slice(0, dot);
      const sig = token.slice(dot + 1);
      const exp = Number(expStr);
      if (Number.isFinite(exp) && exp > Date.now()) {
        const expectedSig = await signPayload(`admin:${expStr}`);
        if (constantTimeEq(sig, expectedSig)) {
          return true;
        }
      }
    }
  }

  // 2. Fallback: explicit passkey header (for CLI/API automation)
  const headerKey = req?.headers.get("x-admin-passkey");
  if (headerKey && constantTimeEq(headerKey, getAdminPasskey())) {
    return true;
  }

  return false;
}
