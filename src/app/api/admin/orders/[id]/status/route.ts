import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sendOrderDeliveredEmail } from "@/lib/email";
import { isAdminAuthorized } from "@/lib/admin-auth";

const schema = z.object({
  orderStatus: z.enum([
    "CONFIRMED",
    "PACKED",
    "SHIPPED",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "CANCELLED",
  ]),
  location: z.string().optional(),
  note: z.string().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status payload." }, { status: 400 });
  }

  const order = await prisma.order.findUnique({
    where: { id },
    include: { shipment: true },
  });
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const updated = await prisma.order.update({
    where: { id },
    data: {
      orderStatus: parsed.data.orderStatus,
      paymentStatus:
        parsed.data.orderStatus === "DELIVERED" && order.paymentMethod === "COD"
          ? "PAID"
          : order.paymentStatus,
    },
  });

  if (order.shipment) {
    const labels: Record<string, string> = {
      CONFIRMED: "Order confirmed and queued for packing.",
      PACKED: "Packed carefully and ready for courier handover.",
      SHIPPED: "Picked up by courier and currently in transit.",
      OUT_FOR_DELIVERY: "Parcel is out for delivery with local courier executive.",
      DELIVERED: "Delivered successfully to the customer.",
      CANCELLED: "Order cancelled.",
    };

    await prisma.shipment.update({
      where: { id: order.shipment.id },
      data: {
        currentStatus: parsed.data.orderStatus,
        events: {
          create: {
            status: parsed.data.orderStatus,
            description: parsed.data.note || labels[parsed.data.orderStatus],
            location: parsed.data.location || `${order.city}, ${order.state}`,
          },
        },
      },
    });
  }

  if (parsed.data.orderStatus === "DELIVERED") {
    await sendOrderDeliveredEmail({
      to: order.email,
      customerName: order.customerName,
      orderNumber: order.orderNumber,
    });
  }

  return NextResponse.json({ order: updated });
}
