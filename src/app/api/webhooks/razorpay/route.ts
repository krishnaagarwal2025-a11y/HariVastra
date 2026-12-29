import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyWebhookSignature } from "@/lib/payments";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature") ?? "";

    if (!verifyWebhookSignature(rawBody, signature)) {
      return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
    }

    const event = JSON.parse(rawBody) as {
      event?: string;
      payload?: {
        payment?: {
          entity?: {
            id: string;
            order_id: string;
            status: string;
          };
        };
      };
    };

    if (event.event === "payment.captured") {
      const entity = event.payload?.payment?.entity;
      if (entity?.order_id) {
        const order = await prisma.order.findFirst({
          where: { razorpayOrderId: entity.order_id },
          include: { items: true },
        });
        if (order && order.paymentStatus !== "PAID") {
          await prisma.$transaction(async (tx) => {
            await tx.order.update({
              where: { id: order.id },
              data: {
                paymentStatus: "PAID",
                orderStatus: "CONFIRMED",
                razorpayPaymentId: entity.id,
              },
            });
            for (const item of order.items) {
              if (item.variantId) {
                await tx.productVariant.update({
                  where: { id: item.variantId },
                  data: { stock: { decrement: item.quantity } },
                });
              }
            }
          });
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Razorpay webhook error:", err);
    return NextResponse.json({ error: "Webhook error" }, { status: 500 });
  }
}
