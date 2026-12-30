"use client";

import React, { useState } from "react";
import { RotateCcw } from "lucide-react";

export default function ReturnsPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [reason, setReason] = useState("Damaged Item");
  const [details, setDetails] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setMessage("");
    const res = await fetch("/api/returns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderNumber, phone, reason, details }),
    });
    const data = await res.json();
    if (res.ok) {
      setStatus("ok");
      setMessage(data.message);
      setOrderNumber("");
      setPhone("");
      setDetails("");
    } else {
      setStatus("error");
      setMessage(data.error || "Could not submit request.");
    }
  }

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-12">
      <div className="text-center mb-8">
        <div className="w-12 h-12 rounded-full bg-[#1B5E5A]/10 text-[#1B5E5A] mx-auto flex items-center justify-center mb-3">
          <RotateCcw className="w-6 h-6" />
        </div>
        <h1 className="font-serif text-4xl font-medium text-[#1F1F1D]">
          Return & Exchange
        </h1>
        <p className="text-sm text-[#66635C] mt-2">
          Received a damaged, defective, or incorrect item? Raise a request within <strong>48 hours of delivery</strong>.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="p-6 sm:p-8 rounded-2xl bg-white border border-[#E5E0D8] space-y-4"
      >
        <div>
          <label className="text-xs font-medium text-[#4A4741] block mb-1">
            Order Number *
          </label>
          <input
            required
            type="text"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
            placeholder="e.g. HV-1024"
            className="w-full border border-[#D8D1C6] rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#1B5E5A]"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-[#4A4741] block mb-1">
            Registered Mobile Number *
          </label>
          <input
            required
            type="tel"
            maxLength={10}
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
            placeholder="10-digit mobile number"
            className="w-full border border-[#D8D1C6] rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#1B5E5A]"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-[#4A4741] block mb-1">
            Reason *
          </label>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full border border-[#D8D1C6] rounded-lg px-3.5 py-2.5 text-sm bg-white outline-none focus:border-[#1B5E5A]"
          >
            <option>Damaged Item</option>
            <option>Defective Stitching / Embroidery</option>
            <option>Wrong Item Delivered</option>
            <option>Missing Item in Parcel</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-[#4A4741] block mb-1">
            Details *
          </label>
          <textarea
            required
            rows={4}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Briefly describe the issue. Please keep unboxing photos/video ready for our WhatsApp support team."
            className="w-full border border-[#D8D1C6] rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#1B5E5A]"
          />
        </div>

        <button
          type="submit"
          disabled={status === "loading"}
          className="w-full py-3 rounded-full bg-[#1B5E5A] hover:bg-[#144946] text-white text-sm font-semibold transition-colors"
        >
          {status === "loading" ? "Submitting..." : "Submit Request"}
        </button>

        {message && (
          <p
            className={`text-xs font-medium text-center ${
              status === "ok" ? "text-[#1B5E5A]" : "text-red-600"
            }`}
          >
            {message}
          </p>
        )}
      </form>
    </div>
  );
}
