"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  MapPin,
  Package,
  Search,
  Truck,
  Clock,
} from "lucide-react";
import { formatINR } from "@/lib/config";

interface TrackingResponse {
  orderNumber: string;
  customerFirstName: string;
  city: string;
  state: string;
  pincode: string;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
  items: Array<{
    id: string;
    title: string;
    variantLabel: string;
    quantity: number;
    lineTotal: number;
  }>;
  shipment: {
    courierName: string;
    awbCode: string;
    estimatedDelivery: string | null;
    currentStatus: string;
    events: Array<{
      id: string;
      status: string;
      description: string;
      location: string;
      eventTime: string;
    }>;
  } | null;
}

const STEPS = [
  { key: "CONFIRMED", label: "Order Confirmed" },
  { key: "PACKED", label: "Packed" },
  { key: "SHIPPED", label: "In Transit" },
  { key: "OUT_FOR_DELIVERY", label: "Out for Delivery" },
  { key: "DELIVERED", label: "Delivered" },
];

function statusIndex(status: string): number {
  const s = status.toUpperCase();
  if (s.includes("DELIVERED")) return 4;
  if (s.includes("OUT_FOR_DELIVERY")) return 3;
  if (s.includes("SHIPPED") || s.includes("TRANSIT")) return 2;
  if (s.includes("PACKED") || s.includes("MANIFESTED")) return 1;
  return 0;
}

function TrackOrderInner() {
  const searchParams = useSearchParams();
  const initialOrder = searchParams.get("order") || "";

  const [input, setInput] = useState(initialOrder);
  const [data, setData] = useState<TrackingResponse | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchTracking = useCallback(async (queryVal: string) => {
    const trimmed = queryVal.trim();
    if (!trimmed) return;
    setLoading(true);
    setError("");
    setData(null);

    try {
      const param = trimmed.toUpperCase().startsWith("HV-")
        ? `order=${encodeURIComponent(trimmed)}`
        : `awb=${encodeURIComponent(trimmed)}`;
      const res = await fetch(`/api/orders/track?${param}`);
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Order not found.");
      } else {
        setData(json);
      }
    } catch {
      setError("Network error while tracking your order.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialOrder) {
      fetchTracking(initialOrder);
    }
  }, [initialOrder, fetchTracking]);

  const currentIdx = data ? statusIndex(data.orderStatus) : 0;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <div className="text-center mb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-[#9A7B3E] font-semibold mb-2">
          Live Delivery Status
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-medium text-[#1F1F1D]">
          Track Your Order
        </h1>
        <p className="text-sm text-[#66635C] mt-2">
          Enter your Hari Vastra Order ID (e.g.{" "}
          <button
            type="button"
            onClick={() => {
              setInput("HV-1001");
              fetchTracking("HV-1001");
            }}
            className="text-[#1B5E5A] font-semibold underline"
          >
            HV-1001
          </button>
          ) or courier AWB number.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          fetchTracking(input);
        }}
        className="flex gap-2 p-2 rounded-full bg-white border border-[#D8D1C6] shadow-sm mb-8"
      >
        <div className="flex-1 flex items-center gap-2 pl-3">
          <Search className="w-4 h-4 text-[#8C877B]" />
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Order ID (HV-1001) or AWB code"
            className="w-full bg-transparent outline-none text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2.5 rounded-full bg-[#1B5E5A] hover:bg-[#144946] text-white text-sm font-medium transition-colors"
        >
          {loading ? "Checking..." : "Track"}
        </button>
      </form>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 text-center">
          {error}
        </div>
      )}

      {data && (
        <div className="space-y-6">
          {/* Summary Card */}
          <div className="p-6 rounded-2xl bg-white border border-[#E5E0D8] space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFEAE2] pb-4">
              <div>
                <p className="text-xs text-[#66635C]">Order Number</p>
                <h2 className="font-serif text-2xl font-semibold text-[#1F1F1D]">
                  {data.orderNumber}
                </h2>
              </div>
              <span className="px-3.5 py-1.5 rounded-full bg-[#1B5E5A]/10 text-[#1B5E5A] text-xs font-semibold uppercase tracking-wider">
                {data.orderStatus.replace(/_/g, " ")}
              </span>
            </div>

            {/* Visual Stepper */}
            <div className="grid grid-cols-5 gap-2">
              {STEPS.map((step, idx) => {
                const done = idx <= currentIdx;
                return (
                  <div key={step.key} className="flex flex-col items-center text-center">
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center mb-2 transition-colors ${
                        done
                          ? "bg-[#1B5E5A] text-white"
                          : "bg-[#F2EFEA] text-[#A8A39A]"
                      }`}
                    >
                      {idx === 4 ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : idx >= 2 ? (
                        <Truck className="w-4 h-4" />
                      ) : (
                        <Package className="w-4 h-4" />
                      )}
                    </div>
                    <span
                      className={`text-[10px] sm:text-xs font-medium leading-tight ${
                        done ? "text-[#1F1F1D]" : "text-[#A8A39A]"
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Courier Details */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-[#EFEAE2] text-xs">
              <div>
                <p className="text-[#66635C]">Courier</p>
                <p className="font-semibold text-[#1F1F1D] mt-0.5">
                  {data.shipment?.courierName || "Assigning soon"}
                </p>
              </div>
              <div>
                <p className="text-[#66635C]">AWB Number</p>
                <p className="font-semibold text-[#1F1F1D] mt-0.5">
                  {data.shipment?.awbCode || "Pending dispatch"}
                </p>
              </div>
              <div>
                <p className="text-[#66635C]">Destination</p>
                <p className="font-semibold text-[#1F1F1D] mt-0.5">
                  {data.city}, {data.state}
                </p>
              </div>
              <div>
                <p className="text-[#66635C]">Expected Delivery</p>
                <p className="font-semibold text-[#1B5E5A] mt-0.5">
                  {data.shipment?.estimatedDelivery || "4–6 business days"}
                </p>
              </div>
            </div>
          </div>

          {/* Scan Timeline */}
          <div className="p-6 rounded-2xl bg-white border border-[#E5E0D8]">
            <h3 className="font-serif text-2xl font-medium text-[#1F1F1D] mb-5">
              Shipment Activity
            </h3>
            {data.shipment && data.shipment.events.length > 0 ? (
              <ol className="relative border-l border-[#DFD9CE] ml-2 space-y-6">
                {data.shipment.events.map((ev, idx) => (
                  <li key={ev.id} className="ml-5">
                    <span
                      className={`absolute -left-2 w-4 h-4 rounded-full border-2 border-white ${
                        idx === 0 ? "bg-[#1B5E5A]" : "bg-[#C9C2B6]"
                      }`}
                    />
                    <p className="text-sm font-semibold text-[#1F1F1D]">
                      {ev.status.replace(/_/g, " ")}
                    </p>
                    <p className="text-xs text-[#4A4741] mt-0.5">{ev.description}</p>
                    <div className="flex flex-wrap items-center gap-3 mt-1 text-[11px] text-[#8C877B]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {ev.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />{" "}
                        {new Date(ev.eventTime).toLocaleString("en-IN", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-[#66635C]">
                Your order is being carefully prepared for dispatch. Courier tracking scans will appear here once picked up.
              </p>
            )}
          </div>

          {/* Items Summary */}
          <div className="p-6 rounded-2xl bg-white border border-[#E5E0D8]">
            <h3 className="font-serif text-xl font-medium text-[#1F1F1D] mb-3">
              Items in Order ({data.paymentMethod} • {formatINR(data.total)})
            </h3>
            <ul className="divide-y divide-[#EFEAE2] text-xs">
              {data.items.map((item) => (
                <li key={item.id} className="py-2 flex justify-between">
                  <span>
                    {item.title} ({item.variantLabel}) × {item.quantity}
                  </span>
                  <span className="font-semibold">{formatINR(item.lineTotal)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-3xl mx-auto px-6 py-16 text-center text-sm text-[#66635C]">
          Loading order tracker...
        </div>
      }
    >
      <TrackOrderInner />
    </Suspense>
  );
}
