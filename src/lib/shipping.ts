import { isLiveShiprocketConfigured } from "./config";

export interface ServiceabilityResult {
  serviceable: boolean;
  provider: "SHIPROCKET" | "MOCK";
  codAvailable: boolean;
  estimatedDays: string;
  courierName: string;
  message: string;
}

export async function checkPincodeServiceability(
  pincode: string,
  cod = false
): Promise<ServiceabilityResult> {
  if (!/^\d{6}$/.test(pincode)) {
    return {
      serviceable: false,
      provider: isLiveShiprocketConfigured() ? "SHIPROCKET" : "MOCK",
      codAvailable: false,
      estimatedDays: "",
      courierName: "",
      message: "Please enter a valid 6-digit Indian PIN code.",
    };
  }

  if (!isLiveShiprocketConfigured()) {
    const firstDigit = Number(pincode[0]);
    const isMetro = ["1", "2", "4", "5", "6"].includes(pincode[0]);
    const eta = isMetro ? "3–5 business days" : "5–7 business days";
    const courier = firstDigit % 2 === 0 ? "Delhivery Surface" : "Blue Dart Express";
    return {
      serviceable: true,
      provider: "MOCK",
      codAvailable: true,
      estimatedDays: eta,
      courierName: courier,
      message: `Delivery available to ${pincode} in ${eta} (Sandbox estimate).`,
    };
  }

  const token = await getShiprocketToken();
  const pickupPin = process.env.SHIPROCKET_PICKUP_PINCODE || "491441";
  const url = `https://apiv2.shiprocket.in/v1/external/courier/serviceability/?pickup_postcode=${pickupPin}&delivery_postcode=${pincode}&cod=${cod ? 1 : 0}&weight=0.3`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    return {
      serviceable: false,
      provider: "SHIPROCKET",
      codAvailable: false,
      estimatedDays: "",
      courierName: "",
      message: "Unable to verify serviceability right now. Please try again.",
    };
  }

  const data = (await res.json()) as {
    data?: {
      available_courier_companies?: Array<{
        courier_name: string;
        estimated_delivery_days: string;
        cod: number;
      }>;
    };
  };

  const companies = data?.data?.available_courier_companies ?? [];
  if (companies.length === 0) {
    return {
      serviceable: false,
      provider: "SHIPROCKET",
      codAvailable: false,
      estimatedDays: "",
      courierName: "",
      message: `Sorry, delivery is currently unavailable for PIN ${pincode}.`,
    };
  }

  const top = companies[0];
  return {
    serviceable: true,
    provider: "SHIPROCKET",
    codAvailable: companies.some((c) => c.cod === 1),
    estimatedDays: `${top.estimated_delivery_days || "4–6"} business days`,
    courierName: top.courier_name,
    message: `Delivery available via ${top.courier_name} in ${top.estimated_delivery_days || "4–6"} business days.`,
  };
}

export async function getShiprocketToken(): Promise<string> {
  const email = process.env.SHIPROCKET_EMAIL;
  const password = process.env.SHIPROCKET_PASSWORD;
  if (!email || !password) {
    throw new Error("Shiprocket credentials are not configured.");
  }

  const res = await fetch("https://apiv2.shiprocket.in/v1/external/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    throw new Error("Shiprocket authentication failed.");
  }

  const data = (await res.json()) as { token: string };
  return data.token;
}

export interface CreateShipmentResult {
  provider: "SHIPROCKET" | "MOCK";
  courierName: string;
  awbCode: string;
  shiprocketOrderId?: string;
  trackingUrl: string;
  labelUrl?: string;
  estimatedDelivery: string;
}

export async function createCourierShipment(params: {
  orderNumber: string;
  customerName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string | null;
  city: string;
  state: string;
  pincode: string;
  subtotal: number;
  paymentMethod: string;
  items: Array<{ title: string; variantLabel: string; quantity: number; unitPrice: number }>;
}): Promise<CreateShipmentResult> {
  const etaDate = new Date();
  etaDate.setDate(etaDate.getDate() + 5);
  const etaLabel = etaDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  if (!isLiveShiprocketConfigured()) {
    const awb = `HVAWB${Date.now().toString().slice(-8)}`;
    return {
      provider: "MOCK",
      courierName: "Delhivery Surface (Sandbox)",
      awbCode: awb,
      trackingUrl: `/track-order?order=${encodeURIComponent(params.orderNumber)}`,
      estimatedDelivery: etaLabel,
    };
  }

  const token = await getShiprocketToken();
  const payload = {
    order_id: params.orderNumber,
    order_date: new Date().toISOString().slice(0, 10),
    pickup_location: process.env.SHIPROCKET_PICKUP_LOCATION || "Primary",
    billing_customer_name: params.customerName,
    billing_last_name: "",
    billing_address: params.addressLine1,
    billing_address_2: params.addressLine2 || "",
    billing_city: params.city,
    billing_pincode: params.pincode,
    billing_state: params.state,
    billing_country: "India",
    billing_email: params.email,
    billing_phone: params.phone.replace(/\D/g, "").slice(-10),
    shipping_is_billing: true,
    order_items: params.items.map((item, idx) => ({
      name: `${item.title} (${item.variantLabel})`,
      sku: `${params.orderNumber}-${idx + 1}`,
      units: item.quantity,
      selling_price: item.unitPrice,
    })),
    payment_method: params.paymentMethod === "COD" ? "COD" : "Prepaid",
    sub_total: params.subtotal,
    length: 20,
    breadth: 15,
    height: 8,
    weight: 0.3,
  };

  const res = await fetch(
    "https://apiv2.shiprocket.in/v1/external/orders/create/adhoc",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Shiprocket order creation failed: ${errText}`);
  }

  const data = (await res.json()) as {
    order_id?: number;
    shipment_id?: number;
    awb_code?: string;
    courier_name?: string;
  };

  const awbCode = data.awb_code || `SR-${data.shipment_id ?? Date.now()}`;
  return {
    provider: "SHIPROCKET",
    courierName: data.courier_name || "Assigned via Shiprocket",
    awbCode,
    shiprocketOrderId: data.order_id ? String(data.order_id) : undefined,
    trackingUrl: `/track-order?order=${encodeURIComponent(params.orderNumber)}`,
    estimatedDelivery: etaLabel,
  };
}
