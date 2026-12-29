import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const token = process.env.SHIPROCKET_WEBHOOK_TOKEN;
    if (token) {
      const incoming = req.headers.get("x-api-key") ?? "";
      if (incoming !== token) {
        return NextResponse.json({ error: "Unauthorized webhook" }, { status: 401 });
      }
    }

    const body = (await req.json()) as {
      awb?: string;
      order_id?: string;
      current_status?: string;
      scans?: Array<{
        activity?: string;
        location?: string;
        date?: string;
      }>;
    };

    const awb = body.awb;
    const shipment = awb
      ? await prisma.shipment.findFirst({ where: { awbCode: awb } })
      : null;

    if (!shipment) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    const latestStatus = (body.current_status || "IN_TRANSIT").toUpperCase();
    const latestScan = body.scans?.[0];

    await prisma.shipment.update({
      where: { id: shipment.id },
      data: {
        currentStatus: latestStatus,
        events: {
          create: {
            status: latestStatus,
            description: latestScan?.activity || `Parcel status updated to ${latestStatus}`,
            location: latestScan?.location || "Courier Network",
            eventTime: latestScan?.date ? new Date(latestScan.date) : new Date(),
          },
        },
      },
    });

    // Reflect on parent order status when major milestone hits
    let orderStatusUpdate: string | null = null;
    if (latestStatus.includes("DELIVERED")) orderStatusUpdate = "DELIVERED";
    else if (latestStatus.includes("OUT FOR DELIVERY")) orderStatusUpdate = "OUT_FOR_DELIVERY";
    else if (latestStatus.includes("TRANSIT") || latestStatus.includes("SHIPPED"))
      orderStatusUpdate = "SHIPPED";
    else if (latestStatus.includes("RTO")) orderStatusUpdate = "RTO";

    if (orderStatusUpdate) {
      await prisma.order.update({
        where: { id: shipment.orderId },
        data: { orderStatus: orderStatusUpdate },
      });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Shipping webhook error:", err);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
