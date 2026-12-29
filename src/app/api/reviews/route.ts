import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  productId: z.string().min(1),
  authorName: z.string().min(2).max(60),
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(5).max(500),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid review" },
        { status: 400 }
      );
    }

    const review = await prisma.review.create({
      data: {
        productId: parsed.data.productId,
        authorName: parsed.data.authorName.trim(),
        rating: parsed.data.rating,
        comment: parsed.data.comment.trim(),
        verified: false,
      },
    });

    return NextResponse.json({ review });
  } catch {
    return NextResponse.json(
      { error: "Unable to submit review right now." },
      { status: 500 }
    );
  }
}
