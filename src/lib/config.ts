export const STORE_CONFIG = {
  name: "Hari Vastra",
  domain: "harivastra.in",
  tagline: "Handcrafted Sacred Attire & Devotional Essentials",
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@harivastra.in",
  supportPhone: process.env.NEXT_PUBLIC_SUPPORT_PHONE || "+91 98765 43210",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919876543210",
  address: "Hari Vastra Boutique, India",
  freeShippingThreshold: 500,
  standardShippingFee: 50,
  codFee: 60,
  dispatchPromise: "Dispatch in 24–48 hrs",
  returnWindowHours: 48,
};

export const KRISHNA_MANTRAS = [
  "हरे कृष्ण हरे कृष्ण कृष्ण कृष्ण हरे हरे • हरे राम हरे राम राम राम हरे हरे",
  "ॐ नमो भगवते वासुदेवाय",
  "कृष्णाय वासुदेवाय हरये परमात्मने • प्रणतः क्लेशनाशाय गोविन्दाय नमो नमः",
  "श्री कृष्ण शरणं मम",
  "राधे राधे • जय श्री कृष्ण",
  "त्वमेव माता च पिता त्वमेव • त्वमेव बन्धुश्च सखा त्वमेव",
];

export const ANNOUNCEMENTS = KRISHNA_MANTRAS;

export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Jammu and Kashmir",
  "Ladakh",
  "Chandigarh",
];

export const SIZE_CHART_LADDOO_GOPAL = [
  { size: "0 no.", idolHeight: "1.5 – 2 inch", gheraDiameter: "4.5 inch" },
  { size: "1 no.", idolHeight: "2 – 2.5 inch", gheraDiameter: "5.5 inch" },
  { size: "2 no.", idolHeight: "2.5 – 3 inch", gheraDiameter: "6.5 inch" },
  { size: "3 no.", idolHeight: "3 – 3.5 inch", gheraDiameter: "7.5 inch" },
  { size: "4 no.", idolHeight: "3.5 – 4 inch", gheraDiameter: "8.5 inch" },
  { size: "5 no.", idolHeight: "4 – 5 inch", gheraDiameter: "10 inch" },
  { size: "6 no.", idolHeight: "5 – 6 inch", gheraDiameter: "11.5 inch" },
  { size: "7 no.", idolHeight: "6 – 7 inch", gheraDiameter: "13 inch" },
  { size: "8 no.", idolHeight: "7 – 8 inch", gheraDiameter: "14.5 inch" },
];

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function calculateTotals(params: {
  subtotal: number;
  paymentMethod: "RAZORPAY" | "COD";
  discountAmount?: number;
  freeShipping?: boolean;
}) {
  const discount = Math.max(0, Math.min(params.discountAmount ?? 0, params.subtotal));
  const afterDiscount = Math.max(0, params.subtotal - discount);
  const shippingFee =
    params.freeShipping || afterDiscount >= STORE_CONFIG.freeShippingThreshold
      ? 0
      : STORE_CONFIG.standardShippingFee;
  const codFee = params.paymentMethod === "COD" ? STORE_CONFIG.codFee : 0;
  const total = afterDiscount + shippingFee + codFee;

  return {
    subtotal: params.subtotal,
    discountAmount: discount,
    shippingFee,
    codFee,
    total,
  };
}

export function parseImages(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    return ["/images/poshak-laddoo-gopal.jpg"];
  } catch {
    return ["/images/poshak-laddoo-gopal.jpg"];
  }
}

export function isLiveRazorpayConfigured(): boolean {
  return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

export function isLiveShiprocketConfigured(): boolean {
  return Boolean(process.env.SHIPROCKET_EMAIL && process.env.SHIPROCKET_PASSWORD);
}
