import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { isAdminAuthorized } from "@/lib/admin-auth";

const createCouponSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2, "Code must be at least 2 characters.")
    .max(30, "Code is too long.")
    .transform((v) => v.toUpperCase().replace(/\s+/g, "")),
  discountType: z.enum(["FREE_SHIPPING", "PERCENT", "FLAT"]),
  value: z.number().int().min(0).default(0),
  minOrder: z.number().int().min(0).default(0),
  active: z.boolean().default(true),
});

export async function GET(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const coupons = await prisma.coupon.findMany({
    orderBy: { code: "asc" },
  });

  return NextResponse.json({ coupons });
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = createCouponSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid coupon details." },
        { status: 400 }
      );
    }

    const { code, discountType, minOrder, active } = parsed.data;
    const value = discountType === "FREE_SHIPPING" ? 0 : parsed.data.value;

    if (discountType === "PERCENT" && (value < 1 || value > 90)) {
      return NextResponse.json(
        { error: "Percentage discount must be between 1% and 90%." },
        { status: 400 }
      );
    }
    if (discountType === "FLAT" && value < 1) {
      return NextResponse.json(
        { error: "Flat discount must be at least ₹1." },
        { status: 400 }
      );
    }

    const existing = await prisma.coupon.findUnique({ where: { code } });
    if (existing) {
      return NextResponse.json(
        { error: `Promo code "${code}" already exists.` },
        { status: 409 }
      );
    }

    const coupon = await prisma.coupon.create({
      data: { code, discountType, value, minOrder, active },
    });

    return NextResponse.json({ coupon }, { status: 201 });
  } catch (err) {
    console.error("Create coupon error:", err);
    return NextResponse.json({ error: "Unable to create promo code." }, { status: 500 });
  }
}
