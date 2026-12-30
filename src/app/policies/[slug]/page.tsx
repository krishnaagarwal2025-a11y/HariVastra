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
        heading: "Eligible Returns & Exchanges",
        body: "Because our items are sacred devotional attire and essentials, returns or replacements are accepted within 48 hours of delivery only if an item arrives damaged, defective, or incorrect. Products must be unused and in original packaging.",
      },
      {
        heading: "Proof Requirement",
        body: "Please record a short unboxing video or clear photos when opening your parcel and submit a request via our Return & Exchange page or WhatsApp support within 48 hours of delivery.",
      },
      {
        heading: "Refund Processing",
        body: "Once approved, prepaid refunds are initiated back to your original payment method (UPI/Card/Bank) within 5–7 business days.",
      },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    updated: "December 2026",
    sections: [
      {
        heading: "Information We Collect",
        body: "When you place an order on Hari Vastra, we collect your name, phone number, email address, and delivery address solely to process, ship, and provide tracking updates for your order.",
      },
      {
        heading: "Payment Security",
        body: "All online payments are processed securely through Razorpay. We never store your debit/credit card numbers, CVV, or UPI PIN on our servers.",
      },
      {
        heading: "Third-Party Sharing",
        body: "Order contact and address details are shared only with our logistics partners (such as Shiprocket/Delhivery) to complete delivery. We never sell customer data.",
      },
    ],
  },
  terms: {
    title: "Terms of Service",
    updated: "December 2026",
    sections: [
      {
        heading: "Handcrafted Variations",
        body: "Many of our poshaks, jewellery pieces, and carved wooden jhoolas are handcrafted in small batches. Minor variations in lace, stone placement, or shade may occur and reflect artisanal craftsmanship.",
      },
      {
        heading: "Pricing & Availability",
        body: "All prices are listed in Indian Rupees (INR). We reserve the right to update prices or cancel orders if an item goes out of stock or has a clear pricing error, with a full refund issued for prepaid orders.",
      },
    ],
  },
  about: {
    title: "About Us",
    updated: "December 2026",
    sections: [
      {
        heading: "Our Story",
        body: "Hari Vastra was born out of devotion and love for sacred craftsmanship. Every poshak, shringar jewellery set, and carved wooden jhoola is thoughtfully selected and handcrafted to bring beauty, comfort, and grace to your daily seva and festive celebrations.",
      },
      {
        heading: "Craftsmanship & Care",
        body: "We work with skilled Indian artisans using soft inner linings, fine zari embroidery, delicate pearl borders, and sturdy wood finishes — packed with care and dispatched within 24–48 hours across India.",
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
