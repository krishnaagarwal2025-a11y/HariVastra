import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

function isAuthorized(req: NextRequest): boolean {
  const passkey = process.env.ADMIN_PASSKEY || "harivastra2026";
  return (req.headers.get("x-admin-passkey") ?? "") === passkey;
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [collections, products] = await Promise.all([
    prisma.collection.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.product.findMany({
      include: {
        collection: { select: { id: true, name: true } },
        variants: { orderBy: { sortOrder: "asc" } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return NextResponse.json({ collections, products });
}

const createSchema = z.object({
  title: z.string().min(2),
  slug: z.string().min(2).optional(),
  description: z.string().min(5),
  collectionId: z.string().min(1),
  imageUrl: z.string().min(1).default("/images/hero-poshak.jpg"),
  badge: z.string().optional(),
  material: z.string().optional(),
  isFeatured: z.boolean().optional(),
  variants: z
    .array(
      z.object({
        label: z.string().min(1),
        price: z.number().int().positive(),
        compareAtPrice: z.number().int().positive().optional().nullable(),
        stock: z.number().int().min(0),
      })
    )
    .min(1),
});

export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid product details." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const baseSlug = (d.slug || d.title)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const uniqueSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

    const product = await prisma.product.create({
      data: {
        title: d.title.trim(),
        slug: uniqueSlug,
        description: d.description.trim(),
        collectionId: d.collectionId,
        images: JSON.stringify([d.imageUrl.trim()]),
        badge: d.badge?.trim() || null,
        material: d.material?.trim() || null,
        isFeatured: Boolean(d.isFeatured),
        isNewArrival: true,
        variants: {
          create: d.variants.map((v, idx) => ({
            label: v.label.trim(),
            sku: `HV-${Date.now().toString().slice(-6)}-${idx + 1}`,
            price: v.price,
            compareAtPrice: v.compareAtPrice ?? null,
            stock: v.stock,
            sortOrder: idx,
          })),
        },
      },
      include: { variants: true, collection: true },
    });

    return NextResponse.json({ product });
  } catch (err) {
    console.error("Admin create product error:", err);
    return NextResponse.json(
      { error: "Unable to create product." },
      { status: 500 }
    );
  }
}
