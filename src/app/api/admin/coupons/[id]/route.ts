import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { isAdminAuthorized } from "@/lib/admin-auth";

const updateCouponSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2)
    .max(30)
    .transform((v) => v.toUpperCase().replace(/\s+/g, ""))
    .optional(),
  discountType: z.enum(["FREE_SHIPPING", "PERCENT", "FLAT"]).optional(),
  value: z.number().int().min(0).optional(),
  minOrder: z.number().int().min(0).optional(),
  active: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateCouponSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid coupon update." },
        { status: 400 }
      );
    }

    const existing = await prisma.coupon.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Promo code not found." }, { status: 404 });
    }

    const nextType = parsed.data.discountType ?? existing.discountType;
    const nextValue =
      nextType === "FREE_SHIPPING" ? 0 : (parsed.data.value ?? existing.value);

    if (nextType === "PERCENT" && (nextValue < 1 || nextValue > 90)) {
      return NextResponse.json(
        { error: "Percentage discount must be between 1% and 90%." },
        { status: 400 }
      );
    }
    if (nextType === "FLAT" && nextValue < 1) {
      return NextResponse.json(
        { error: "Flat discount must be at least ₹1." },
        { status: 400 }
      );
    }

    const coupon = await prisma.coupon.update({
      where: { id },
      data: {
        ...(parsed.data.code !== undefined ? { code: parsed.data.code } : {}),
        ...(parsed.data.discountType !== undefined
          ? { discountType: parsed.data.discountType }
          : {}),
        value: nextValue,
        ...(parsed.data.minOrder !== undefined ? { minOrder: parsed.data.minOrder } : {}),
        ...(parsed.data.active !== undefined ? { active: parsed.data.active } : {}),
      },
    });

    return NextResponse.json({ coupon });
  } catch (err) {
    console.error("Update coupon error:", err);
    return NextResponse.json({ error: "Unable to update promo code." }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    await prisma.coupon.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete coupon error:", err);
    return NextResponse.json({ error: "Unable to delete promo code." }, { status: 500 });
  }
}
