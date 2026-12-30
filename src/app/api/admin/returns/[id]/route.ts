import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

function isAuthorized(req: NextRequest): boolean {
  const passkey = process.env.ADMIN_PASSKEY || "harivastra2026";
  return (req.headers.get("x-admin-passkey") ?? "") === passkey;
}

const schema = z.object({
  status: z.enum(["REQUESTED", "APPROVED", "REJECTED", "COMPLETED"]),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid return status." }, { status: 400 });
  }

  const updated = await prisma.returnRequest.update({
    where: { id },
    data: { status: parsed.data.status },
  });

  return NextResponse.json({ returnRequest: updated });
}
