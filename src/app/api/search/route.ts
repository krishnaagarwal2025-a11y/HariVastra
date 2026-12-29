import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseImages } from "@/lib/config";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (!q) {
    return NextResponse.json({ products: [] });
  }

  const products = await prisma.product.findMany({
    where: {
      OR: [
        { title: { contains: q } },
        { description: { contains: q } },
        { collection: { name: { contains: q } } },
      ],
    },
    include: {
      collection: { select: { name: true } },
      variants: { orderBy: { price: "asc" }, take: 1 },
    },
    take: 8,
  });

  return NextResponse.json({
    products: products.map((p) => ({
      id: p.id,
      title: p.title,
      slug: p.slug,
      imageUrl: parseImages(p.images)[0],
      minPrice: p.variants[0]?.price ?? 0,
      collectionName: p.collection.name,
    })),
  });
}
