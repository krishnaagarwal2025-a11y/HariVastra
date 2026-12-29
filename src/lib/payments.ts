import crypto from "crypto";
import { isLiveRazorpayConfigured } from "./config";

export interface CreateGatewayOrderResult {
  provider: "RAZORPAY" | "MOCK";
  orderId: string;
  amountPaise: number;
  currency: "INR";
  keyId: string | null;
}

export async function createPaymentOrder(params: {
  amountInr: number;
  receipt: string;
}): Promise<CreateGatewayOrderResult> {
  const amountPaise = Math.round(params.amountInr * 100);

  if (!isLiveRazorpayConfigured()) {
    return {
      provider: "MOCK",
      orderId: `order_mock_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      amountPaise,
      currency: "INR",
      keyId: null,
    };
  }

  const keyId = process.env.RAZORPAY_KEY_ID!;
  const keySecret = process.env.RAZORPAY_KEY_SECRET!;
  const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");

  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${authHeader}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: "INR",
      receipt: params.receipt,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Razorpay order creation failed: ${errText}`);
  }

  const data = (await res.json()) as { id: string; amount: number };
  return {
    provider: "RAZORPAY",
    orderId: data.id,
    amountPaise: data.amount,
    currency: "INR",
    keyId,
  };
}

export function verifyRazorpaySignature(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}): boolean {
  if (!isLiveRazorpayConfigured()) {
    // In local Sandbox/Mock mode, allow deterministic mock signature
    return params.razorpaySignature === "MOCK_VERIFIED";
  }

  const keySecret = process.env.RAZORPAY_KEY_SECRET!;
  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${params.razorpayOrderId}|${params.razorpayPaymentId}`)
    .digest("hex");

  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(params.razorpaySignature, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function verifyWebhookSignature(rawBody: string, signature: string): boolean {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return false;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");

  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signature, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
