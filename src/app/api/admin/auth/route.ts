import { NextRequest, NextResponse } from "next/server";
import {
  createAdminSessionCookie,
  destroyAdminSessionCookie,
  isAdminAuthorized,
  verifyAdminPasskey,
} from "@/lib/admin-auth";

export async function GET(req: NextRequest) {
  const authed = await isAdminAuthorized(req);
  return NextResponse.json({ authenticated: authed });
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as { passkey?: string };
  const passkey = String(body.passkey ?? "");

  if (!(await verifyAdminPasskey(passkey))) {
    return NextResponse.json(
      { error: "Incorrect admin passkey." },
      { status: 401 }
    );
  }

  await createAdminSessionCookie();
  return NextResponse.json({ authenticated: true });
}

export async function DELETE() {
  await destroyAdminSessionCookie();
  return NextResponse.json({ ok: true });
}
