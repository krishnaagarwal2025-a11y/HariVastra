import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isLiveRazorpayConfigured, isLiveShiprocketConfigured } from "@/lib/config";

function isAuthorized(req: NextRequest): boolean {
  const passkey = process.env.ADMIN_PASSKEY || "harivastra2026";
  const provided = req.headers.get("x-admin-passkey") ?? "";
  return provided === passkey;
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [orders, returns, productsCount, subscribersCount] = await Promise.all([
    prisma.order.findMany({
      include: {
        items: true,
        shipment: { include: { events: { orderBy: { eventTime: "desc" } } } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.returnRequest.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.product.count(),
    prisma.subscriber.count(),
  ]);

  const totalRevenue = orders
    .filter((o) => o.orderStatus !== "CANCELLED")
    .reduce((sum, o) => sum + o.total, 0);

  return NextResponse.json({
    integrations: {
      razorpayLive: isLiveRazorpayConfigured(),
      shiprocketLive: isLiveShiprocketConfigured(),
    },
    stats: {
      totalOrders: orders.length,
      totalRevenue,
      pendingShipment: orders.filter(
        (o) => !o.shipment && o.orderStatus !== "CANCELLED"
      ).length,
      productsCount,
      subscribersCount,
      openReturns: returns.filter((r) => r.status === "REQUESTED").length,
    },
    orders,
    returns,
  });
}
