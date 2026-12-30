import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

function isAuthorized(req: NextRequest): boolean {
  const passkey = process.env.ADMIN_PASSKEY || "harivastra2026";
  return (req.headers.get("x-admin-passkey") ?? "") === passkey;
}

const patchSchema = z.object({
  variantId: z.string().min(1),
  price: z.number().int().positive().optional(),
  stock: z.number().int().min(0).optional(),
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
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid variant update." }, { status: 400 });
  }

  const updated = await prisma.productVariant.update({
    where: { id: parsed.data.variantId, productId: id },
    data: {
      ...(parsed.data.price !== undefined ? { price: parsed.data.price } : {}),
      ...(parsed.data.stock !== undefined ? { stock: parsed.data.stock } : {}),
    },
  });

  return NextResponse.json({ variant: updated });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  await prisma.product.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
