"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { STORE_CONFIG } from "@/lib/config";
import { BrandLogo } from "./BrandLogo";

export function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus("ok");
        setMessage(data.message || "Thank you for subscribing!");
        setEmail("");
      } else {
        setStatus("error");
        setMessage(data.error || "Could not subscribe right now.");
      }
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  }

  return (
    <>
      <footer className="bg-[#1E1E1C] text-[#FAF9F7] mt-auto">
        {/* Newsletter Block */}
        <div className="border-b border-white/10">
          <div className="max-w-2xl mx-auto px-6 py-16 text-center">
            <h2 className="font-serif text-3xl sm:text-4xl font-medium tracking-wide mb-3">
              Subscribe to our updates
            </h2>
            <p className="text-sm text-neutral-300 mb-6">
              Be the first to know about new festive poshaks, Janmashtami launches, and exclusive offers.
            </p>
            <form
              onSubmit={handleSubscribe}
              className="max-w-md mx-auto flex items-center border border-white/30 rounded-full px-4 py-1.5 bg-white/5 focus-within:border-[#D7BE82]"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="flex-1 bg-transparent outline-none text-sm text-white placeholder:text-neutral-400 px-2 py-2"
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="p-2 text-white hover:text-[#D7BE82] transition-colors"
                aria-label="Subscribe"
              >
                <ArrowRight className="w-5 h-5" />
              </button>
            </form>
            {message && (
              <p
                className={`text-xs mt-3 ${
                  status === "ok" ? "text-emerald-400" : "text-red-400"
                }`}
              >
                {message}
              </p>
            )}
          </div>
        </div>

        {/* Links & Brand */}
        <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-1 space-y-4">
            <BrandLogo inverted />
            <p className="text-xs text-neutral-400 leading-relaxed">
              Handcrafted deity poshaks, shringar jewellery, and wooden temple essentials delivered safely across India.
            </p>
          </div>

          <div>
            <h3 className="font-serif text-lg font-medium mb-3 text-[#D7BE82]">
              Shop
            </h3>
            <ul className="space-y-2 text-xs text-neutral-300">
              <li>
                <Link href="/collections/laddoo-gopal-poshak" className="hover:text-white">
                  Laddoo Gopal Poshak
                </Link>
              </li>
              <li>
                <Link href="/collections/radharani-poshak" className="hover:text-white">
                  Radharani Poshak
                </Link>
              </li>
              <li>
                <Link href="/collections/deity-jewellery" className="hover:text-white">
                  Deity Jewellery
                </Link>
              </li>
              <li>
                <Link href="/collections/wooden-collection" className="hover:text-white">
                  Wooden Jhoola & Sinhasan
                </Link>
              </li>
              <li>
                <Link href="/collections/all" className="hover:text-white">
                  All Products
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-lg font-medium mb-3 text-[#D7BE82]">
              Orders & Support
            </h3>
            <ul className="space-y-2 text-xs text-neutral-300">
              <li>
                <Link href="/track-order" className="hover:text-white">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link href="/returns" className="hover:text-white">
                  Returns & Exchanges
                </Link>
              </li>
              <li>
                <Link href="/policies/shipping" className="hover:text-white">
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link href="/policies/refund" className="hover:text-white">
                  Refund Policy
                </Link>
              </li>
              <li>
                <Link href="/policies/contact" className="hover:text-white">
                  Contact Information
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-lg font-medium mb-3 text-[#D7BE82]">
              Policies & Legal
            </h3>
            <ul className="space-y-2 text-xs text-neutral-300">
              <li>
                <Link href="/policies/privacy" className="hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/policies/terms" className="hover:text-white">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-white">
                  Merchant Admin Panel
                </Link>
              </li>
            </ul>
            <p className="text-[11px] text-neutral-500 mt-4">
              Support: {STORE_CONFIG.supportEmail}
            </p>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="border-t border-white/10">
          <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-neutral-400">
            <p>© {new Date().getFullYear()} {STORE_CONFIG.name} ({STORE_CONFIG.domain}). All rights reserved.</p>
            <p>Payments via UPI / Razorpay & COD • Pan-India Tracking</p>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Support Button */}
      <a
        href={`https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
          "Hare Krishna! I have a question regarding an order on Hari Vastra."
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-full bg-[#25D366] text-white px-4 py-3 shadow-lg hover:bg-[#1FB859] transition-transform hover:scale-105 text-xs font-semibold"
        aria-label="Chat on WhatsApp"
      >
        <MessageCircle className="w-5 h-5" />
        <span className="hidden sm:inline">WhatsApp Us</span>
      </a>
    </>
  );
}
