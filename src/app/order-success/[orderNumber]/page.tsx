import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, PackageCheck, Truck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatINR } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true },
  });

  if (!order) {
    notFound();
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16">
      <div className="p-8 rounded-2xl bg-white border border-[#E5E0D8] text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-[#1B5E5A]/10 text-[#1B5E5A] mx-auto flex items-center justify-center">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <p className="text-xs uppercase tracking-[0.2em] text-[#9A7B3E] font-semibold">
          Hare Krishna! Order Received
        </p>
        <h1 className="font-serif text-4xl font-medium text-[#1F1F1D]">
          Thank you, {order.customerName.split(" ")[0]}!
        </h1>
        <p className="text-sm text-[#66635C]">
          Your order <strong className="text-[#1F1F1D]">{order.orderNumber}</strong> is{" "}
          <strong>{order.orderStatus}</strong> ({order.paymentMethod === "COD" ? "Cash on Delivery" : "Paid Online"}).
        </p>

        <div className="text-left mt-6 p-4 rounded-xl bg-[#FAF9F7] border border-[#EAE5DC] space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-[#66635C]">Delivery to:</span>
            <span className="font-medium text-[#1F1F1D]">
              {order.city}, {order.state} – {order.pincode}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#66635C]">Total Amount:</span>
            <span className="font-semibold text-[#1B5E5A]">
              {formatINR(order.total)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#66635C]">Payment Status:</span>
            <span className="font-medium text-[#1F1F1D]">{order.paymentStatus}</span>
          </div>
        </div>

        <ul className="text-left divide-y divide-[#EFEAE2] border-t border-b border-[#EFEAE2] py-2">
          {order.items.map((item) => (
            <li key={item.id} className="py-2 flex justify-between text-xs">
              <span className="text-[#3B3935]">
                {item.title} ({item.variantLabel}) × {item.quantity}
              </span>
              <span className="font-semibold text-[#1F1F1D]">
                {formatINR(item.lineTotal)}
              </span>
            </li>
          ))}
        </ul>

        <div className="pt-4 flex flex-wrap justify-center gap-3">
          <Link
            href={`/track-order?order=${encodeURIComponent(order.orderNumber)}`}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1B5E5A] text-white text-sm font-medium hover:bg-[#144946]"
          >
            <Truck className="w-4 h-4" />
            Track Order Live
          </Link>
          <Link
            href="/collections/all"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#D8D1C6] text-[#1F1F1D] text-sm font-medium hover:bg-[#F2EFEA]"
          >
            <PackageCheck className="w-4 h-4" />
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
