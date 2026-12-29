import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  orderNumber: z.string().min(3),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
  reason: z.string().min(2),
  details: z.string().min(10, "Please describe the issue briefly (at least 10 characters)"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid request" },
        { status: 400 }
      );
    }

    const reqRecord = await prisma.returnRequest.create({
      data: {
        orderNumber: parsed.data.orderNumber.toUpperCase().trim(),
        phone: parsed.data.phone.trim(),
        reason: parsed.data.reason,
        details: parsed.data.details.trim(),
      },
    });

    return NextResponse.json({
      id: reqRecord.id,
      message: "Your return/exchange request has been submitted. Our team will contact you within 24 hours.",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to submit request right now." },
      { status: 500 }
    );
  }
}
