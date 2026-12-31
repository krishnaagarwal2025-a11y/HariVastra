import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  code: z.string().min(1),
  subtotal: z.number().nonnegative(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid coupon request." }, { status: 400 });
    }

    const code = parsed.data.code.toUpperCase().trim();
    const coupon = await prisma.coupon.findUnique({ where: { code } });

    if (!coupon || !coupon.active) {
      return NextResponse.json({ error: "Invalid or expired coupon code." }, { status: 404 });
    }

    if (parsed.data.subtotal < coupon.minOrder) {
      return NextResponse.json(
        { error: `Minimum order value of ₹${coupon.minOrder} required for ${coupon.code}.` },
        { status: 400 }
      );
    }

    if (coupon.discountType === "FREE_SHIPPING") {
      return NextResponse.json({
        code: coupon.code,
        discountAmount: 0,
        freeShipping: true,
        description: "Free shipping applied!",
      });
    }

    const discountAmount =
      coupon.discountType === "PERCENT"
        ? Math.round((parsed.data.subtotal * coupon.value) / 100)
        : Math.min(coupon.value, parsed.data.subtotal);

    return NextResponse.json({
      code: coupon.code,
      discountAmount,
      freeShipping: false,
      description:
        coupon.discountType === "PERCENT"
          ? `${coupon.value}% off applied`
          : `₹${coupon.value} flat discount applied`,
    });
  } catch {
    return NextResponse.json({ error: "Unable to validate coupon." }, { status: 500 });
  }
}
