import { notFound } from "next/navigation";
import { STORE_CONFIG } from "@/lib/config";

const POLICIES: Record<
  string,
  { title: string; updated: string; sections: Array<{ heading: string; body: string }> }
> = {
  shipping: {
    title: "Shipping Policy",
    updated: "December 2026",
    sections: [
      {
        heading: "Order Dispatch Time",
        body: "All orders placed on Hari Vastra (harivastra.in) are carefully packed and dispatched within 24–48 business hours (excluding Sundays and public holidays).",
      },
      {
        heading: "Shipping Charges",
        body: `Prepaid orders of ₹${STORE_CONFIG.freeShippingThreshold} and above qualify for FREE delivery across India. Prepaid orders below ₹${STORE_CONFIG.freeShippingThreshold} carry a flat shipping fee of ₹${STORE_CONFIG.standardShippingFee}. Cash on Delivery (COD) orders carry a flat ₹${STORE_CONFIG.codFee} handling charge.`,
      },
      {
        heading: "Delivery Timelines & Live Tracking",
        body: "Estimated delivery is 3–5 business days for metro cities and 5–8 business days for other serviceable PIN codes across India. Once dispatched, you can track your parcel live on our Track Order page using your Order ID or AWB number.",
      },
    ],
  },
  refund: {
    title: "Refund & Cancellation Policy",
    updated: "December 2026",
    sections: [
      {
        heading: "Order Cancellations",
        body: `Orders can be cancelled before they are dispatched by emailing ${STORE_CONFIG.supportEmail} with your Order ID. Once an order has been shipped, it cannot be cancelled.`,
      },
      {
        heading: "Eligible Returns & Exchanges",
        body: "Because our items are sacred devotional attire, returns or replacements are accepted within 48 hours of delivery only if an item arrives damaged, defective, or incorrect. Products must be unused and in original packaging.",
      },
      {
        heading: "Proof Requirement",
        body: `Please record a short unboxing video or clear photos when opening your parcel and submit a request via our Return & Exchange page or email ${STORE_CONFIG.supportEmail} within 48 hours of delivery.`,
      },
      {
        heading: "Refund Processing Timeline",
        body: "Once approved (or upon valid pre-dispatch cancellation), prepaid refunds are initiated back to your original payment method (UPI/Card/Netbanking) within 5–7 business days.",
      },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    updated: "December 2026",
    sections: [
      {
        heading: "Information We Collect",
        body: "When you place an order or create an account on Hari Vastra, we collect your name, phone number, email address, and delivery address solely to process, ship, and provide tracking updates for your order.",
      },
      {
        heading: "Payment Security",
        body: "All online payments are processed securely through Razorpay in compliance with RBI and PCI-DSS standards. We never store your debit/credit card numbers, CVV, or UPI PIN on our servers.",
      },
      {
        heading: "Third-Party Sharing",
        body: "Order contact and address details are shared only with our logistics partners to complete delivery. We never sell, rent, or trade customer personal data.",
      },
      {
        heading: "Contact & Data Requests",
        body: `For any privacy or data deletion inquiries, please email ${STORE_CONFIG.supportEmail}.`,
      },
    ],
  },
  terms: {
    title: "Terms of Service",
    updated: "December 2026",
    sections: [
      {
        heading: "Handcrafted Variations",
        body: "Our Laddoo Gopal crochet poshaks are handcrafted in small batches. Minor variations in yarn shade, border detailing, or stone placement may occur and reflect authentic artisanal craftsmanship.",
      },
      {
        heading: "Pricing & Availability",
        body: "All prices are listed in Indian Rupees (INR). We reserve the right to update prices or cancel orders if an item goes out of stock or has a clear pricing error, with a full refund issued for prepaid orders within 5–7 business days.",
      },
      {
        heading: "Governing Law",
        body: "These terms and any transactions on Hari Vastra (harivastra.in) are governed by the laws of India.",
      },
      {
        heading: "Grievance & Support",
        body: `If you have any questions regarding these terms or your order, please contact us at ${STORE_CONFIG.supportEmail}.`,
      },
    ],
  },
  about: {
    title: "About Us",
    updated: "December 2026",
    sections: [
      {
        heading: "Our Story",
        body: "Hari Vastra was born out of devotion and love for sacred craftsmanship. Every handcrafted woolen crochet Laddoo Gopal poshak is thoughtfully made to bring warmth, beauty, and grace to your daily seva and festive celebrations, with Radharani poshaks launching soon.",
      },
      {
        heading: "Craftsmanship & Care",
        body: "We work with skilled Indian artisans using soft wool yarn, delicate borders, and careful finishing — packed securely and dispatched within 24–48 business hours across India.",
      },
      {
        heading: "Reach Us",
        body: `For bulk temple orders, custom sizing questions, or feedback, write to us anytime at ${STORE_CONFIG.supportEmail}.`,
      },
    ],
  },
  contact: {
    title: "Contact Information",
    updated: "December 2026",
    sections: [
      {
        heading: "Customer Support",
        body: `For order inquiries, bulk temple/festival orders, or sizing assistance, please email us at ${STORE_CONFIG.supportEmail}. Our team typically responds within 24 hours.`,
      },
      {
        heading: "Business Hours",
        body: "Monday to Saturday, 10:00 AM – 7:00 PM IST.",
      },
      {
        heading: "Website",
        body: `https://${STORE_CONFIG.domain}`,
      },
    ],
  },
};

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const policy = POLICIES[slug];
  if (!policy) notFound();

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
      <p className="text-xs uppercase tracking-[0.2em] text-[#9A7B3E] font-semibold mb-2">
        Hari Vastra Policies
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl font-medium text-[#1F1F1D] mb-2">
        {policy.title}
      </h1>
      <p className="text-xs text-[#8C877B] mb-10">Last updated: {policy.updated}</p>

      <div className="space-y-8 p-6 sm:p-8 rounded-2xl bg-white border border-[#E5E0D8]">
        {policy.sections.map((sec) => (
          <div key={sec.heading}>
            <h2 className="font-serif text-2xl font-medium text-[#1F1F1D] mb-2">
              {sec.heading}
            </h2>
            <p className="text-sm text-[#4A4741] leading-relaxed">{sec.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
