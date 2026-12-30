import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createCourierShipment } from "@/lib/shipping";
import { sendOrderDispatchedEmail } from "@/lib/email";
import { isAdminAuthorized } from "@/lib/admin-auth";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true, shipment: true },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  if (order.shipment) {
    return NextResponse.json({ shipment: order.shipment, alreadyShipped: true });
  }

  try {
    const shipmentRes = await createCourierShipment({
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      email: order.email,
      phone: order.phone,
      addressLine1: order.addressLine1,
      addressLine2: order.addressLine2,
      city: order.city,
      state: order.state,
      pincode: order.pincode,
      subtotal: order.subtotal,
      paymentMethod: order.paymentMethod,
      items: order.items,
    });

    const shipment = await prisma.shipment.create({
      data: {
        orderId: order.id,
        provider: shipmentRes.provider,
        courierName: shipmentRes.courierName,
        awbCode: shipmentRes.awbCode,
        shiprocketOrderId: shipmentRes.shiprocketOrderId,
        trackingUrl: shipmentRes.trackingUrl,
        estimatedDelivery: shipmentRes.estimatedDelivery,
        currentStatus: "MANIFESTED",
        events: {
          create: {
            status: "MANIFESTED",
            description: `Shipment created with ${shipmentRes.courierName}. AWB ${shipmentRes.awbCode} assigned.`,
            location: "Hari Vastra Studio",
          },
        },
      },
      include: { events: true },
    });

    await prisma.order.update({
      where: { id: order.id },
      data: { orderStatus: "PACKED" },
    });

    await sendOrderDispatchedEmail({
      to: order.email,
      customerName: order.customerName,
      orderNumber: order.orderNumber,
      courierName: shipmentRes.courierName,
      awbCode: shipmentRes.awbCode,
      estimatedDelivery: shipmentRes.estimatedDelivery,
    });

    return NextResponse.json({ shipment });
  } catch (err) {
    console.error("Create shipment error:", err);
    return NextResponse.json(
      { error: "Failed to create shipment with courier provider." },
      { status: 500 }
    );
  }
}
