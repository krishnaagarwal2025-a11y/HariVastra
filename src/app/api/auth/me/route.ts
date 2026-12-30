import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ user: null, orders: [], addresses: [] });
    }

    const [orders, addresses] = await Promise.all([
      prisma.order.findMany({
        where: {
          OR: [{ userId: user.id }, { email: user.email }],
        },
        include: {
          items: true,
          shipment: {
            select: {
              courierName: true,
              awbCode: true,
              estimatedDelivery: true,
              currentStatus: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.address.findMany({
        where: { userId: user.id },
        orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
      }),
    ]);

    return NextResponse.json({ user, orders, addresses });
  } catch (err) {
    console.error("Auth me error:", err);
    return NextResponse.json({ user: null, orders: [], addresses: [] });
  }
}
