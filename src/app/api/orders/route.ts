import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { calculateTotals, parseImages } from "@/lib/config";
import { createPaymentOrder } from "@/lib/payments";
import { getCurrentUser } from "@/lib/auth";
import { sendOrderConfirmationEmail } from "@/lib/email";

const orderSchema = z.object({
  customerName: z.string().min(2, "Full name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  addressLine1: z.string().min(5, "Street address is required"),
  addressLine2: z.string().optional(),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  pincode: z.string().regex(/^\d{6}$/, "Enter a valid 6-digit PIN code"),
  paymentMethod: z.enum(["RAZORPAY", "COD"]),
  couponCode: z.string().optional(),
  notes: z.string().optional(),
  items: z
    .array(
      z.object({
        variantId: z.string().min(1),
        quantity: z.number().int().min(1).max(20),
      })
    )
    .min(1, "Cart cannot be empty"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = orderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid checkout details" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const currentUser = await getCurrentUser().catch(() => null);

    // Fetch authoritative variant prices & stock from DB (never trust browser prices!)
    const variantIds = data.items.map((i) => i.variantId);
    const dbVariants = await prisma.productVariant.findMany({
      where: { id: { in: variantIds } },
      include: { product: true },
    });

    const variantMap = new Map(dbVariants.map((v) => [v.id, v]));
    let subtotal = 0;
    const lineItems: Array<{
      productId: string;
      variantId: string;
      title: string;
      variantLabel: string;
      imageUrl: string;
      unitPrice: number;
      quantity: number;
      lineTotal: number;
    }> = [];

    for (const item of data.items) {
      const variant = variantMap.get(item.variantId);
      if (!variant) {
        return NextResponse.json(
          { error: "One of the items in your bag is no longer available." },
          { status: 400 }
        );
      }
      if (variant.stock < item.quantity) {
        return NextResponse.json(
          {
            error: `Only ${variant.stock} left in stock for ${variant.product.title} (${variant.label}).`,
          },
          { status: 400 }
        );
      }
      const lineTotal = variant.price * item.quantity;
      subtotal += lineTotal;
      lineItems.push({
        productId: variant.productId,
        variantId: variant.id,
        title: variant.product.title,
        variantLabel: variant.label,
        imageUrl: parseImages(variant.product.images)[0],
        unitPrice: variant.price,
        quantity: item.quantity,
        lineTotal,
      });
    }

    // Coupon validation on server
    let discountAmount = 0;
    let freeShipping = false;
    let appliedCouponCode: string | null = null;
    if (data.couponCode?.trim()) {
      const code = data.couponCode.trim().toUpperCase();
      const coupon = await prisma.coupon.findUnique({ where: { code } });
      if (coupon && coupon.active && subtotal >= coupon.minOrder) {
        if (coupon.discountType === "FREE_SHIPPING") {
          freeShipping = true;
        } else {
          discountAmount =
            coupon.discountType === "PERCENT"
              ? Math.round((subtotal * coupon.value) / 100)
              : Math.min(coupon.value, subtotal);
        }
        appliedCouponCode = coupon.code;
      }
    }

    const totals = calculateTotals({
      subtotal,
      paymentMethod: data.paymentMethod,
      discountAmount,
      freeShipping,
    });

    // Compute next unique order number from max existing HV-XXXX (safe even after deletions)
    const existingOrders = await prisma.order.findMany({
      select: { orderNumber: true },
    });
    let maxNum = 1000;
    for (const o of existingOrders) {
      const m = /^HV-(\d+)$/.exec(o.orderNumber);
      if (m) {
        const n = parseInt(m[1], 10);
        if (n > maxNum) maxNum = n;
      }
    }
    const orderNumber = `HV-${maxNum + 1}`;

    let gatewayOrder = null;
    if (data.paymentMethod === "RAZORPAY") {
      gatewayOrder = await createPaymentOrder({
        amountInr: totals.total,
        receipt: orderNumber,
      });
    }

    // Create Order + deduct stock for COD (sequential queries — Cloudflare D1 compatible)
    const createdOrder = await prisma.order.create({
      data: {
        orderNumber,
        customerName: data.customerName,
        email: data.email,
        phone: data.phone,
        addressLine1: data.addressLine1,
        addressLine2: data.addressLine2,
        city: data.city,
        state: data.state,
        pincode: data.pincode,
        subtotal: totals.subtotal,
        shippingFee: totals.shippingFee,
        codFee: totals.codFee,
        discountAmount: totals.discountAmount,
        couponCode: appliedCouponCode,
        total: totals.total,
        paymentMethod: data.paymentMethod,
        paymentStatus: data.paymentMethod === "COD" ? "COD_PENDING" : "PENDING",
        orderStatus: data.paymentMethod === "COD" ? "CONFIRMED" : "PLACED",
        razorpayOrderId: gatewayOrder?.orderId ?? null,
        notes: data.notes,
        userId: currentUser?.id ?? null,
        items: {
          create: lineItems,
        },
      },
      include: { items: true },
    });

    if (data.paymentMethod === "COD") {
      for (const li of lineItems) {
        await prisma.productVariant.update({
          where: { id: li.variantId },
          data: { stock: { decrement: li.quantity } },
        });
      }

      await sendOrderConfirmationEmail({
        to: createdOrder.email,
        customerName: createdOrder.customerName,
        orderNumber: createdOrder.orderNumber,
        total: createdOrder.total,
        paymentMethod: "COD",
      });
    }

    return NextResponse.json({
      orderId: createdOrder.id,
      orderNumber: createdOrder.orderNumber,
      total: createdOrder.total,
      paymentMethod: createdOrder.paymentMethod,
      gateway: gatewayOrder,
    });
  } catch (err) {
    console.error("Order creation failed:", err);
    return NextResponse.json(
      { error: "Unable to create order right now. Please try again." },
      { status: 500 }
    );
  }
}
