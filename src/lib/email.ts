import { STORE_CONFIG, formatINR } from "./config";

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
}

export function isResendConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

export async function sendEmail(params: SendEmailParams): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    // Graceful no-op in Sandbox mode until RESEND_API_KEY is configured
    return false;
  }

  const from =
    process.env.EMAIL_FROM || `${STORE_CONFIG.name} <orders@${STORE_CONFIG.domain}>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: params.to,
        subject: params.subject,
        html: params.html,
      }),
    });
    return res.ok;
  } catch (err) {
    console.error("Email send failed:", err);
    return false;
  }
}

function wrapEmail(title: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html>
<body style="margin:0;padding:24px;background:#FAF9F7;font-family:Arial,sans-serif;color:#1F1F1D;">
  <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #E5E0D8;border-radius:16px;overflow:hidden;">
    <div style="background:#1E1E1C;padding:20px 24px;text-align:center;">
      <p style="margin:0;font-family:Georgia,serif;font-size:22px;color:#FAF9F7;letter-spacing:1px;">Hari Vastra</p>
      <p style="margin:4px 0 0;font-size:10px;letter-spacing:2px;color:#D7BE82;text-transform:uppercase;">${STORE_CONFIG.domain}</p>
    </div>
    <div style="padding:28px 24px;">
      <h1 style="margin:0 0 12px;font-family:Georgia,serif;font-size:24px;color:#1F1F1D;">${title}</h1>
      ${bodyHtml}
    </div>
    <div style="background:#F2EFEA;padding:14px 24px;text-align:center;font-size:11px;color:#66635C;">
      Hare Krishna • Questions? Reply to ${STORE_CONFIG.supportEmail}
    </div>
  </div>
</body>
</html>`;
}

export async function sendOrderConfirmationEmail(params: {
  to: string;
  customerName: string;
  orderNumber: string;
  total: number;
  paymentMethod: string;
}) {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://store.harivastra.workers.dev";
  const trackUrl = `${siteUrl}/track-order?order=${encodeURIComponent(params.orderNumber)}`;

  return sendEmail({
    to: params.to,
    subject: `Order Confirmed: ${params.orderNumber} — Hari Vastra`,
    html: wrapEmail(
      `Thank you, ${params.customerName.split(" ")[0]}!`,
      `<p style="font-size:14px;line-height:1.6;color:#4A4741;">
        We have received your order <strong>${params.orderNumber}</strong> and will prepare it for dispatch within 24–48 hours.
      </p>
      <div style="margin:18px 0;padding:14px;background:#FAF9F7;border:1px solid #EAE5DC;border-radius:10px;font-size:13px;">
        <p style="margin:0 0 6px;"><strong>Total:</strong> ${formatINR(params.total)}</p>
        <p style="margin:0;"><strong>Payment Mode:</strong> ${params.paymentMethod === "COD" ? "Cash on Delivery" : "Paid Online (Razorpay)"}</p>
      </div>
      <a href="${trackUrl}" style="display:inline-block;padding:12px 24px;background:#1B5E5A;color:#FFFFFF;text-decoration:none;border-radius:999px;font-size:13px;font-weight:bold;">Track Your Order</a>`
    ),
  });
}

export async function sendOrderDispatchedEmail(params: {
  to: string;
  customerName: string;
  orderNumber: string;
  courierName: string;
  awbCode: string;
  estimatedDelivery?: string | null;
}) {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://store.harivastra.workers.dev";
  const trackUrl = `${siteUrl}/track-order?order=${encodeURIComponent(params.orderNumber)}`;

  return sendEmail({
    to: params.to,
    subject: `Dispatched: Order ${params.orderNumber} — Hari Vastra`,
    html: wrapEmail(
      `Your sacred parcel is on its way!`,
      `<p style="font-size:14px;line-height:1.6;color:#4A4741;">
        Hare Krishna ${params.customerName.split(" ")[0]}, order <strong>${params.orderNumber}</strong> has been packed and handed over for delivery.
      </p>
      <div style="margin:18px 0;padding:14px;background:#FAF9F7;border:1px solid #EAE5DC;border-radius:10px;font-size:13px;">
        <p style="margin:0 0 6px;"><strong>Courier:</strong> ${params.courierName}</p>
        <p style="margin:0 0 6px;"><strong>AWB Number:</strong> ${params.awbCode}</p>
        <p style="margin:0;"><strong>Estimated Delivery:</strong> ${params.estimatedDelivery || "4–6 business days"}</p>
      </div>
      <a href="${trackUrl}" style="display:inline-block;padding:12px 24px;background:#1B5E5A;color:#FFFFFF;text-decoration:none;border-radius:999px;font-size:13px;font-weight:bold;">Track Live Status</a>`
    ),
  });
}

export async function sendOrderDeliveredEmail(params: {
  to: string;
  customerName: string;
  orderNumber: string;
}) {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://store.harivastra.workers.dev";

  return sendEmail({
    to: params.to,
    subject: `Delivered: Order ${params.orderNumber} — Hari Vastra`,
    html: wrapEmail(
      `Order ${params.orderNumber} Delivered!`,
      `<p style="font-size:14px;line-height:1.6;color:#4A4741;">
        Hare Krishna ${params.customerName.split(" ")[0]}, we hope you love your Hari Vastra parcel! If there is any issue with the items, please reach out within 48 hours via our Returns page or WhatsApp.
      </p>
      <a href="${siteUrl}/collections/all" style="display:inline-block;padding:12px 24px;background:#1B5E5A;color:#FFFFFF;text-decoration:none;border-radius:999px;font-size:13px;font-weight:bold;">Browse New Arrivals</a>`
    ),
  });
}
