"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, ShieldCheck, Tag, Truck } from "lucide-react";
import {
  INDIAN_STATES,
  calculateTotals,
  formatINR,
} from "@/lib/config";
import { useCart } from "@/components/CartContext";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, clearCart } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("Uttar Pradesh");
  const [pincode, setPincode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"RAZORPAY" | "COD">("RAZORPAY");
  const [notes, setNotes] = useState("");

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountAmount: number;
    freeShipping?: boolean;
    description: string;
  } | null>(null);
  const [couponError, setCouponError] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data?.user) return;
        const defAddr = data.addresses?.[0];
        if (defAddr) {
          setCustomerName(defAddr.fullName || data.user.name || "");
          setPhone(defAddr.phone || data.user.phone || "");
          setAddressLine1(defAddr.addressLine1 || "");
          setAddressLine2(defAddr.addressLine2 || "");
          setCity(defAddr.city || "");
          setState(defAddr.state || "Uttar Pradesh");
          setPincode(defAddr.pincode || "");
        } else {
          setCustomerName(data.user.name || "");
          setPhone(data.user.phone || "");
        }
        setEmail(data.user.email || "");
      })
      .catch(() => {});
  }, []);

  // Mock Razorpay confirmation sheet (shown only when no live keys are set)
  const [mockModal, setMockModal] = useState<{
    orderNumber: string;
    razorpayOrderId: string;
    total: number;
  } | null>(null);

  const totals = calculateTotals({
    subtotal,
    paymentMethod,
    discountAmount: appliedCoupon?.discountAmount ?? 0,
    freeShipping: appliedCoupon?.freeShipping ?? false,
  });

  const handleApplyCoupon = async () => {
    setCouponError("");
    if (!couponInput.trim()) return;
    const res = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: couponInput, subtotal }),
    });
    const data = await res.json();
    if (res.ok) {
      setAppliedCoupon(data);
    } else {
      setAppliedCoupon(null);
      setCouponError(data.error || "Invalid coupon");
    }
  };

  const loadRazorpayScript = () =>
    new Promise<boolean>((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const completePaymentVerification = async (payload: {
    orderNumber: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }) => {
    const res = await fetch("/api/payments/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Payment verification failed.");
      setSubmitting(false);
      return;
    }
    clearCart();
    router.push(`/order-success/${encodeURIComponent(payload.orderNumber)}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          email,
          phone,
          addressLine1,
          addressLine2,
          city,
          state,
          pincode,
          paymentMethod,
          couponCode: appliedCoupon?.code,
          notes,
          items: items.map((i) => ({
            variantId: i.variantId,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not place order.");
        setSubmitting(false);
        return;
      }

      if (paymentMethod === "COD") {
        clearCart();
        router.push(`/order-success/${encodeURIComponent(data.orderNumber)}`);
        return;
      }

      // Razorpay Live/Test Checkout vs Built-in Sandbox Modal
      if (data.gateway?.provider === "RAZORPAY" && data.gateway.keyId) {
        const loaded = await loadRazorpayScript();
        if (!loaded || !window.Razorpay) {
          setError("Unable to load Razorpay Checkout. Please refresh and try again.");
          setSubmitting(false);
          return;
        }
        const rzp = new window.Razorpay({
          key: data.gateway.keyId,
          amount: data.gateway.amountPaise,
          currency: "INR",
          name: "Hari Vastra",
          description: `Order ${data.orderNumber}`,
          order_id: data.gateway.orderId,
          prefill: { name: customerName, email, contact: phone },
          theme: { color: "#1B5E5A" },
          handler: async (response: {
            razorpay_payment_id: string;
            razorpay_order_id: string;
            razorpay_signature: string;
          }) => {
            await completePaymentVerification({
              orderNumber: data.orderNumber,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
          },
          modal: {
            ondismiss: () => setSubmitting(false),
          },
        });
        rzp.open();
      } else {
        setMockModal({
          orderNumber: data.orderNumber,
          razorpayOrderId: data.gateway.orderId,
          total: data.total,
        });
        setSubmitting(false);
      }
    } catch {
      setError("Network error while placing your order.");
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-6 py-24 text-center">
        <h1 className="font-serif text-3xl font-medium text-[#1F1F1D] mb-2">
          Your bag is empty
        </h1>
        <p className="text-sm text-[#66635C] mb-6">
          Add handcrafted poshaks, jewellery, or wooden temple items before checking out.
        </p>
        <Link
          href="/collections/all"
          className="inline-block px-7 py-3 rounded-full bg-[#1B5E5A] text-white text-sm font-medium hover:bg-[#144946]"
        >
          Shop Collections
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1F1F1D]">
          Secure Checkout
        </h1>
        <p className="text-xs text-[#66635C] mt-1 flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5 text-[#1B5E5A]" /> Guest checkout enabled — no forced account signup required.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12"
      >
        {/* Left: Shipping & Payment Form */}
        <div className="lg:col-span-7 space-y-6">
          {/* Contact & Delivery */}
          <div className="p-6 rounded-2xl bg-white border border-[#E5E0D8] space-y-4">
            <h2 className="font-serif text-2xl font-medium text-[#1F1F1D]">
              1. Delivery Address (India)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-[#4A4741] block mb-1">
                  Full Name *
                </label>
                <input
                  required
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full border border-[#D8D1C6] rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#1B5E5A]"
                  placeholder="Enter receiver's full name"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#4A4741] block mb-1">
                  Email Address *
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-[#D8D1C6] rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#1B5E5A]"
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#4A4741] block mb-1">
                  10-Digit Mobile Number *
                </label>
                <input
                  required
                  type="tel"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                  className="w-full border border-[#D8D1C6] rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#1B5E5A]"
                  placeholder="9876543210"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-[#4A4741] block mb-1">
                  House / Flat No., Street Address *
                </label>
                <input
                  required
                  type="text"
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  className="w-full border border-[#D8D1C6] rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#1B5E5A]"
                  placeholder="House No., Colony, Landmark"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-[#4A4741] block mb-1">
                  Apartment / Suite (optional)
                </label>
                <input
                  type="text"
                  value={addressLine2}
                  onChange={(e) => setAddressLine2(e.target.value)}
                  className="w-full border border-[#D8D1C6] rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#1B5E5A]"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#4A4741] block mb-1">
                  City *
                </label>
                <input
                  required
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full border border-[#D8D1C6] rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#1B5E5A]"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#4A4741] block mb-1">
                  State *
                </label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full border border-[#D8D1C6] rounded-lg px-3.5 py-2.5 text-sm bg-white outline-none focus:border-[#1B5E5A]"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-[#4A4741] block mb-1">
                  PIN Code *
                </label>
                <input
                  required
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                  className="w-full border border-[#D8D1C6] rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#1B5E5A]"
                  placeholder="6-digit PIN"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#4A4741] block mb-1">
                  Order Note (optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full border border-[#D8D1C6] rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#1B5E5A]"
                  placeholder="e.g. Gift wrap, festival date"
                />
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="p-6 rounded-2xl bg-white border border-[#E5E0D8] space-y-4">
            <h2 className="font-serif text-2xl font-medium text-[#1F1F1D]">
              2. Payment Method
            </h2>
            <label
              className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                paymentMethod === "RAZORPAY"
                  ? "border-[#1B5E5A] bg-[#1B5E5A]/5"
                  : "border-[#DFD9CE]"
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                checked={paymentMethod === "RAZORPAY"}
                onChange={() => setPaymentMethod("RAZORPAY")}
                className="mt-1 accent-[#1B5E5A]"
              />
              <div className="flex-1">
                <p className="text-sm font-semibold text-[#1F1F1D] flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#1B5E5A]" />
                  Razorpay Secure (UPI, Cards, Netbanking, Wallets)
                </p>
                <p className="text-xs text-[#66635C] mt-0.5">
                  Save ₹60 COD fee! Free delivery on prepaid orders above ₹500.
                </p>
              </div>
            </label>

            <label
              className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                paymentMethod === "COD"
                  ? "border-[#1B5E5A] bg-[#1B5E5A]/5"
                  : "border-[#DFD9CE]"
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                checked={paymentMethod === "COD"}
                onChange={() => setPaymentMethod("COD")}
                className="mt-1 accent-[#1B5E5A]"
              />
              <div className="flex-1">
                <p className="text-sm font-semibold text-[#1F1F1D] flex items-center gap-2">
                  <Truck className="w-4 h-4 text-[#1B5E5A]" />
                  Cash on Delivery (COD)
                </p>
                <p className="text-xs text-[#66635C] mt-0.5">
                  Pay in cash/UPI at delivery (+₹60 flat COD handling charge).
                </p>
              </div>
            </label>

            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 rounded-full bg-[#1B5E5A] hover:bg-[#144946] text-white text-sm font-semibold tracking-wide transition-colors disabled:opacity-60"
            >
              {submitting
                ? "Processing..."
                : paymentMethod === "RAZORPAY"
                ? `Pay ${formatINR(totals.total)} Securely`
                : `Place COD Order (${formatINR(totals.total)})`}
            </button>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="p-6 rounded-2xl bg-white border border-[#E5E0D8] sticky top-28 space-y-5">
            <h2 className="font-serif text-2xl font-medium text-[#1F1F1D]">
              Order Summary
            </h2>
            <ul className="divide-y divide-[#EFEAE2] max-h-72 overflow-y-auto pr-1">
              {items.map((item) => (
                <li key={item.variantId} className="py-3 flex items-center gap-3">
                  <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-[#F2EFEA] shrink-0">
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-[#1F1F1D] truncate">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-[#66635C]">
                      {item.variantLabel} × {item.quantity}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-[#1F1F1D]">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            {/* Coupon */}
            <div className="pt-2 border-t border-[#EFEAE2]">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Enter promo code"
                  className="flex-1 border border-[#D8D1C6] rounded-full px-3.5 py-2 text-xs outline-none focus:border-[#1B5E5A]"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-[#1E1E1C] text-white text-xs font-medium hover:bg-[#1B5E5A]"
                >
                  <Tag className="w-3.5 h-3.5" /> Apply
                </button>
              </div>
              {appliedCoupon && (
                <p className="text-xs text-[#1B5E5A] font-medium mt-1.5">
                  {appliedCoupon.code}: {appliedCoupon.description}
                </p>
              )}
              {couponError && (
                <p className="text-xs text-red-600 mt-1.5">{couponError}</p>
              )}
            </div>

            {/* Totals Breakdown */}
            <div className="space-y-2 text-xs pt-2 border-t border-[#EFEAE2]">
              <div className="flex justify-between text-[#5C5951]">
                <span>Subtotal</span>
                <span>{formatINR(totals.subtotal)}</span>
              </div>
              {totals.discountAmount > 0 && (
                <div className="flex justify-between text-[#1B5E5A] font-medium">
                  <span>Discount ({appliedCoupon?.code})</span>
                  <span>-{formatINR(totals.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#5C5951]">
                <span>Shipping</span>
                <span>
                  {totals.shippingFee === 0 ? "FREE" : formatINR(totals.shippingFee)}
                </span>
              </div>
              {totals.codFee > 0 && (
                <div className="flex justify-between text-[#5C5951]">
                  <span>COD Handling Charge</span>
                  <span>{formatINR(totals.codFee)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-semibold text-[#1F1F1D] pt-3 border-t border-[#E5E0D8]">
                <span>Total Payable</span>
                <span>{formatINR(totals.total)}</span>
              </div>
            </div>
          </div>
        </div>
      </form>

      {/* Sandbox Payment Modal (Active only while Razorpay keys are blank) */}
      {mockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" />
          <div className="relative bg-white rounded-2xl border border-[#E5E0D8] max-w-sm w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#EFEAE2] pb-3">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#9A7B3E] font-semibold">
                  Razorpay Sandbox Preview
                </p>
                <h3 className="font-serif text-2xl font-medium text-[#1F1F1D]">
                  Hari Vastra
                </h3>
              </div>
              <span className="text-lg font-semibold text-[#1B5E5A]">
                {formatINR(mockModal.total)}
              </span>
            </div>
            <p className="text-xs text-[#66635C] leading-relaxed">
              Live Razorpay API keys are not set in <code>.env</code> yet. Click below to simulate a verified UPI/Card payment for order <strong>{mockModal.orderNumber}</strong>.
            </p>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() =>
                  completePaymentVerification({
                    orderNumber: mockModal.orderNumber,
                    razorpayOrderId: mockModal.razorpayOrderId,
                    razorpayPaymentId: `pay_mock_${Date.now()}`,
                    razorpaySignature: "MOCK_VERIFIED",
                  })
                }
                className="w-full py-3 rounded-full bg-[#1B5E5A] hover:bg-[#144946] text-white text-sm font-semibold"
              >
                Simulate Successful UPI Payment
              </button>
              <button
                type="button"
                onClick={() => setMockModal(null)}
                className="w-full py-2.5 rounded-full border border-[#D8D1C6] text-xs font-medium text-[#66635C]"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
