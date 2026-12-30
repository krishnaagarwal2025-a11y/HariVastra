import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parseImages } from "@/lib/config";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ authenticated: false, items: [] });
  }

  const saved = await prisma.cartItem.findMany({
    where: { userId: user.id },
  });

  if (saved.length === 0) {
    return NextResponse.json({ authenticated: true, items: [] });
  }

  const variants = await prisma.productVariant.findMany({
    where: { id: { in: saved.map((s) => s.variantId) } },
    include: { product: true },
  });
  const map = new Map(variants.map((v) => [v.id, v]));

  const items = saved
    .map((s) => {
      const v = map.get(s.variantId);
      if (!v) return null;
      return {
        productId: v.productId,
        variantId: v.id,
        slug: v.product.slug,
        title: v.product.title,
        variantLabel: v.label,
        price: v.price,
        compareAtPrice: v.compareAtPrice,
        imageUrl: parseImages(v.product.images)[0],
        quantity: Math.min(s.quantity, Math.max(1, v.stock)),
        maxStock: v.stock,
      };
    })
    .filter(Boolean);

  return NextResponse.json({ authenticated: true, items });
}

const syncSchema = z.object({
  items: z.array(
    z.object({
      productId: z.string(),
      variantId: z.string(),
      quantity: z.number().int().min(1).max(20),
    })
  ),
});

export async function PUT(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = syncSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid cart payload" }, { status: 400 });
  }

  await prisma.cartItem.deleteMany({ where: { userId: user.id } });

  for (const item of parsed.data.items) {
    await prisma.cartItem.create({
      data: {
        userId: user.id,
        productId: item.productId,
        variantId: item.variantId,
        quantity: item.quantity,
      },
    });
  }

  return NextResponse.json({ ok: true });
}
