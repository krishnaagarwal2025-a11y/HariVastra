import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const orderNumber = req.nextUrl.searchParams.get("order")?.trim().toUpperCase();
  const awb = req.nextUrl.searchParams.get("awb")?.trim().toUpperCase();

  if (!orderNumber && !awb) {
    return NextResponse.json(
      { error: "Provide an Order ID (e.g. HV-1001) or AWB number." },
      { status: 400 }
    );
  }

  const order = orderNumber
    ? await prisma.order.findUnique({
        where: { orderNumber },
        include: {
          items: true,
          shipment: {
            include: {
              events: { orderBy: { eventTime: "desc" } },
            },
          },
        },
      })
    : await prisma.order.findFirst({
        where: { shipment: { awbCode: awb } },
        include: {
          items: true,
          shipment: {
            include: {
              events: { orderBy: { eventTime: "desc" } },
            },
          },
        },
      });

  if (!order) {
    return NextResponse.json(
      { error: "No order found matching that ID or AWB number." },
      { status: 404 }
    );
  }

  // Mask full address for public privacy while showing helpful city/state
  return NextResponse.json({
    orderNumber: order.orderNumber,
    customerFirstName: order.customerName.split(" ")[0],
    city: order.city,
    state: order.state,
    pincode: order.pincode,
    subtotal: order.subtotal,
    shippingFee: order.shippingFee,
    codFee: order.codFee,
    discountAmount: order.discountAmount,
    total: order.total,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    orderStatus: order.orderStatus,
    createdAt: order.createdAt,
    items: order.items,
    shipment: order.shipment,
  });
}
