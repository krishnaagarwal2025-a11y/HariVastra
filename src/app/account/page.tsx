"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Heart,
  LogOut,
  MapPin,
  Package,
  Plus,
  Tag,
  Trash2,
  Truck,
  User,
  Wallet,
} from "lucide-react";
import { INDIAN_STATES, formatINR } from "@/lib/config";
import { useCart } from "@/components/CartContext";

interface AccountUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
}

interface AccountOrder {
  id: string;
  orderNumber: string;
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
  } | null;
}

interface AccountAddress {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

type TabKey = "orders" | "addresses" | "offers" | "wallet" | "wishlist";

const OFFERS = [
  {
    code: "HARI10",
    title: "10% Off Your Order",
    desc: "Valid on orders ₹499 and above. Apply at checkout.",
  },
  {
    code: "SEVA50",
    title: "Flat ₹50 Off",
    desc: "Valid on orders ₹600 and above. Apply at checkout.",
  },
  {
    code: "FREE SHIP",
    title: "Free Prepaid Delivery",
    desc: "Automatically unlocked on prepaid orders above ₹500.",
  },
];

function AccountPageInner() {
  const { refreshFromServer } = useCart();
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get("tab") as TabKey) || "orders";

  const [tab, setTab] = useState<TabKey>(initialTab);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<AccountUser | null>(null);
  const [orders, setOrders] = useState<AccountOrder[]>([]);
  const [addresses, setAddresses] = useState<AccountAddress[]>([]);

  // Auth form
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Add address form
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrLabel, setAddrLabel] = useState("Home");
  const [addrName, setAddrName] = useState("");
  const [addrPhone, setAddrPhone] = useState("");
  const [addrLine1, setAddrLine1] = useState("");
  const [addrCity, setAddrCity] = useState("");
  const [addrState, setAddrState] = useState("Uttar Pradesh");
  const [addrPin, setAddrPin] = useState("");
  const [addrDefault, setAddrDefault] = useState(true);
  const [addrMsg, setAddrMsg] = useState("");

  useEffect(() => {
    const paramTab = searchParams.get("tab") as TabKey | null;
    if (paramTab && ["orders", "addresses", "offers", "wallet", "wishlist"].includes(paramTab)) {
      setTab(paramTab);
    }
  }, [searchParams]);

  const loadMe = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setOrders(data.orders ?? []);
        setAddresses(data.addresses ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMe();
  }, [loadMe]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setSubmitting(true);
    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email, password }
          : { name, email, phone, password };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Authentication failed.");
        return;
      }
      await loadMe();
      await refreshFromServer();
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setOrders([]);
    setAddresses([]);
    await refreshFromServer();
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddrMsg("");
    const res = await fetch("/api/auth/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        label: addrLabel,
        fullName: addrName,
        phone: addrPhone,
        addressLine1: addrLine1,
        city: addrCity,
        state: addrState,
        pincode: addrPin,
        isDefault: addrDefault,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setShowAddrForm(false);
      setAddrName("");
      setAddrPhone("");
      setAddrLine1("");
      setAddrCity("");
      setAddrPin("");
      await loadMe();
    } else {
      setAddrMsg(data.error || "Could not save address.");
    }
  };

  const handleDeleteAddress = async (id: string) => {
    await fetch(`/api/auth/addresses?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    await loadMe();
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-24 text-center text-sm text-[#66635C]">
        Loading your account...
      </div>
    );
  }

  // Allow viewing Offers, Wallet, and Wishlist even as guest
  const publicGuestView =
    !user && (tab === "offers" || tab === "wallet" || tab === "wishlist");

  if (!user && !publicGuestView) {
    return (
      <div className="max-w-md mx-auto px-4 py-14">
        <div className="p-7 rounded-2xl bg-white border border-[#E5E0D8] shadow-sm space-y-5">
          <div className="text-center">
            <div className="w-12 h-12 rounded-full bg-[#1B5E5A]/10 text-[#1B5E5A] mx-auto flex items-center justify-center mb-3">
              <User className="w-6 h-6" />
            </div>
            <h1 className="font-serif text-3xl font-medium text-[#1F1F1D]">
              {mode === "login" ? "Welcome Back" : "Create Account"}
            </h1>
            <p className="text-xs text-[#66635C] mt-1">
              Sign in to sync your Seva Bag across devices, save addresses, and view past orders.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-[#F2EFEA]">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setAuthError("");
              }}
              className={`py-2 text-xs font-semibold rounded-full transition-colors ${
                mode === "login"
                  ? "bg-white text-[#1F1F1D] shadow-sm"
                  : "text-[#66635C]"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setAuthError("");
              }}
              className={`py-2 text-xs font-semibold rounded-full transition-colors ${
                mode === "register"
                  ? "bg-white text-[#1F1F1D] shadow-sm"
                  : "text-[#66635C]"
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleAuth} className="space-y-3.5">
            {mode === "register" && (
              <>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full border border-[#D8D1C6] rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#1B5E5A]"
                />
                <input
                  type="tel"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                  placeholder="10-digit Mobile (optional)"
                  className="w-full border border-[#D8D1C6] rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#1B5E5A]"
                />
              </>
            )}
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="w-full border border-[#D8D1C6] rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#1B5E5A]"
            />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min. 6 characters)"
              className="w-full border border-[#D8D1C6] rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#1B5E5A]"
            />

            {authError && (
              <p className="text-xs text-red-600 font-medium">{authError}</p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-full bg-[#1B5E5A] hover:bg-[#144946] text-white text-sm font-semibold transition-colors disabled:opacity-60"
            >
              {submitting
                ? "Please wait..."
                : mode === "login"
                ? "Sign In"
                : "Create Account"}
            </button>
          </form>

          <p className="text-[11px] text-center text-[#8C877B]">
            Prefer not to register?{" "}
            <Link href="/track-order" className="text-[#1B5E5A] underline">
              Track orders as guest
            </Link>
            .
          </p>
        </div>
      </div>
    );
  }

  const tabs: Array<{ key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { key: "orders", label: "My Orders", icon: Package },
    { key: "addresses", label: "Saved Addresses", icon: MapPin },
    { key: "offers", label: "Offers", icon: Tag },
    { key: "wallet", label: "My Wallet", icon: Wallet },
    { key: "wishlist", label: "Wishlist", icon: Heart },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E0D8] pb-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-[#1B5E5A] text-white font-serif text-2xl font-semibold flex items-center justify-center border-2 border-[#D7BE82]">
            {user ? user.name.trim().charAt(0).toUpperCase() : "G"}
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#9A7B3E] font-semibold">
              My Account
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1F1F1D]">
              {user ? `Hare Krishna, ${user.name.split(" ")[0]}` : "Guest Account"}
            </h1>
            <p className="text-xs text-[#66635C]">
              {user ? `${user.email}${user.phone ? ` • ${user.phone}` : ""}` : "Sign in to sync orders & saved addresses"}
            </p>
          </div>
        </div>
        {user ? (
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#D8D1C6] text-xs font-medium hover:bg-[#F2EFEA]"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setTab("orders")}
            className="px-5 py-2 rounded-full bg-[#1B5E5A] text-white text-xs font-semibold"
          >
            Sign In
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`inline-flex items-center gap-1.5 shrink-0 px-4 py-2 rounded-full text-xs font-medium border transition-colors ${
                active
                  ? "bg-[#1E1E1C] text-white border-[#1E1E1C]"
                  : "bg-white text-[#3B3935] border-[#DFD9CE] hover:border-[#1B5E5A]"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* ORDERS TAB */}
      {tab === "orders" && user && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-medium text-[#1F1F1D]">
              My Orders ({orders.length})
            </h2>
            <Link
              href="/track-order"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1B5E5A]/10 text-[#1B5E5A] text-xs font-semibold hover:bg-[#1B5E5A]/20"
            >
              <Truck className="w-3.5 h-3.5" /> Track Any Order
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white border border-[#E5E0D8] text-center">
              <p className="text-sm text-[#66635C] mb-4">
                You haven&apos;t placed any orders yet.
              </p>
              <Link
                href="/collections/all"
                className="inline-block px-6 py-2.5 rounded-full bg-[#1B5E5A] text-white text-xs font-semibold"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="p-5 rounded-2xl bg-white border border-[#E5E0D8] space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEAE2] pb-3">
                    <div>
                      <p className="text-sm font-semibold text-[#1F1F1D]">
                        Order {order.orderNumber}
                      </p>
                      <p className="text-[11px] text-[#8C877B]">
                        {new Date(order.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}{" "}
                        • {order.paymentMethod} • {order.paymentStatus}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="px-3 py-1 rounded-full bg-[#1B5E5A]/10 text-[#1B5E5A] text-[11px] font-semibold">
                        {order.orderStatus.replace(/_/g, " ")}
                      </span>
                      <span className="text-sm font-semibold text-[#1F1F1D]">
                        {formatINR(order.total)}
                      </span>
                    </div>
                  </div>
                  <ul className="space-y-1 text-xs text-[#4A4741]">
                    {order.items.map((item) => (
                      <li key={item.id} className="flex justify-between">
                        <span>
                          {item.title} ({item.variantLabel}) × {item.quantity}
                        </span>
                        <span>{formatINR(item.lineTotal)}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] text-[#66635C]">
                      {order.shipment
                        ? `Courier: ${order.shipment.courierName} • AWB: ${order.shipment.awbCode}`
                        : "Preparing for dispatch"}
                    </span>
                    <Link
                      href={`/track-order?order=${encodeURIComponent(order.orderNumber)}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B5E5A] hover:underline"
                    >
                      <Truck className="w-3.5 h-3.5" /> Track Order
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ADDRESSES TAB */}
      {tab === "addresses" && user && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-medium text-[#1F1F1D]">
              Saved Addresses
            </h2>
            <button
              type="button"
              onClick={() => setShowAddrForm((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1E1E1C] text-white text-xs font-medium hover:bg-[#1B5E5A]"
            >
              <Plus className="w-3.5 h-3.5" /> Add Address
            </button>
          </div>

          {showAddrForm && (
            <form
              onSubmit={handleSaveAddress}
              className="p-5 rounded-2xl bg-white border border-[#E5E0D8] grid grid-cols-1 sm:grid-cols-2 gap-3"
            >
              <input
                type="text"
                value={addrLabel}
                onChange={(e) => setAddrLabel(e.target.value)}
                placeholder="Label (Home, Mandir, Office)"
                className="border border-[#D8D1C6] rounded-lg px-3 py-2 text-xs outline-none focus:border-[#1B5E5A]"
              />
              <input
                required
                type="text"
                value={addrName}
                onChange={(e) => setAddrName(e.target.value)}
                placeholder="Receiver Full Name"
                className="border border-[#D8D1C6] rounded-lg px-3 py-2 text-xs outline-none focus:border-[#1B5E5A]"
              />
              <input
                required
                type="tel"
                maxLength={10}
                value={addrPhone}
                onChange={(e) => setAddrPhone(e.target.value.replace(/\D/g, ""))}
                placeholder="10-digit Mobile"
                className="border border-[#D8D1C6] rounded-lg px-3 py-2 text-xs outline-none focus:border-[#1B5E5A]"
              />
              <input
                required
                type="text"
                maxLength={6}
                value={addrPin}
                onChange={(e) => setAddrPin(e.target.value.replace(/\D/g, ""))}
                placeholder="6-digit PIN Code"
                className="border border-[#D8D1C6] rounded-lg px-3 py-2 text-xs outline-none focus:border-[#1B5E5A]"
              />
              <input
                required
                type="text"
                value={addrLine1}
                onChange={(e) => setAddrLine1(e.target.value)}
                placeholder="Street address, landmark"
                className="sm:col-span-2 border border-[#D8D1C6] rounded-lg px-3 py-2 text-xs outline-none focus:border-[#1B5E5A]"
              />
              <input
                required
                type="text"
                value={addrCity}
                onChange={(e) => setAddrCity(e.target.value)}
                placeholder="City"
                className="border border-[#D8D1C6] rounded-lg px-3 py-2 text-xs outline-none focus:border-[#1B5E5A]"
              />
              <select
                value={addrState}
                onChange={(e) => setAddrState(e.target.value)}
                className="border border-[#D8D1C6] rounded-lg px-3 py-2 text-xs bg-white outline-none focus:border-[#1B5E5A]"
              >
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
              <label className="sm:col-span-2 flex items-center gap-2 text-xs text-[#4A4741]">
                <input
                  type="checkbox"
                  checked={addrDefault}
                  onChange={(e) => setAddrDefault(e.target.checked)}
                  className="accent-[#1B5E5A]"
                />
                Set as default delivery address
              </label>
              {addrMsg && <p className="sm:col-span-2 text-xs text-red-600">{addrMsg}</p>}
              <div className="sm:col-span-2 flex gap-2">
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#1B5E5A] text-white text-xs font-semibold"
                >
                  Save Address
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddrForm(false)}
                  className="px-5 py-2 rounded-full border border-[#D8D1C6] text-xs"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {addresses.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white border border-[#E5E0D8] text-center text-sm text-[#66635C]">
              No saved addresses yet. Add one for faster checkout.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="p-4 rounded-xl bg-white border border-[#E5E0D8] flex justify-between gap-3"
                >
                  <div className="text-xs space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#1F1F1D]">{addr.label}</span>
                      {addr.isDefault && (
                        <span className="px-2 py-0.5 rounded-full bg-[#1B5E5A]/10 text-[#1B5E5A] text-[10px] font-semibold">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="font-medium text-[#3B3935]">{addr.fullName}</p>
                    <p className="text-[#66635C]">{addr.addressLine1}</p>
                    <p className="text-[#66635C]">
                      {addr.city}, {addr.state} – {addr.pincode}
                    </p>
                    <p className="text-[#8C877B]">Phone: {addr.phone}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteAddress(addr.id)}
                    className="text-[#8C877B] hover:text-red-600 h-fit p-1"
                    aria-label="Delete address"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* OFFERS TAB */}
      {tab === "offers" && (
        <section className="space-y-4">
          <h2 className="font-serif text-2xl font-medium text-[#1F1F1D]">
            Active Offers & Coupons
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {OFFERS.map((offer) => (
              <div
                key={offer.code}
                className="p-5 rounded-2xl bg-white border border-[#E5E0D8] space-y-2"
              >
                <span className="inline-block px-3 py-1 rounded-full bg-[#1B5E5A]/10 text-[#1B5E5A] text-xs font-bold tracking-wider">
                  {offer.code}
                </span>
                <h3 className="font-serif text-xl font-medium text-[#1F1F1D]">
                  {offer.title}
                </h3>
                <p className="text-xs text-[#66635C]">{offer.desc}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* WALLET TAB */}
      {tab === "wallet" && (
        <section className="p-8 rounded-2xl bg-white border border-[#E5E0D8] text-center space-y-3">
          <div className="w-14 h-14 rounded-full bg-[#1B5E5A]/10 text-[#1B5E5A] mx-auto flex items-center justify-center">
            <Wallet className="w-7 h-7" />
          </div>
          <p className="text-xs uppercase tracking-widest text-[#9A7B3E] font-semibold">
            Hari Vastra Seva Credits
          </p>
          <p className="font-serif text-5xl font-semibold text-[#1F1F1D]">₹0</p>
          <p className="text-xs text-[#66635C] max-w-md mx-auto">
            Store credits, festive rewards, and eligible refund credits will appear here automatically.
          </p>
        </section>
      )}

      {/* WISHLIST TAB */}
      {tab === "wishlist" && (
        <section className="p-10 rounded-2xl bg-white border border-[#E5E0D8] text-center space-y-3">
          <Heart className="w-10 h-10 text-[#C8C1B4] mx-auto" />
          <h2 className="font-serif text-2xl font-medium text-[#1F1F1D]">
            Your Wishlist is Empty
          </h2>
          <p className="text-xs text-[#66635C] max-w-sm mx-auto">
            Browse our handcrafted poshaks, deity jewellery, and wooden jhoolas to find favorites for your seva.
          </p>
          <Link
            href="/collections/all"
            className="inline-block mt-2 px-6 py-2.5 rounded-full bg-[#1B5E5A] text-white text-xs font-semibold"
          >
            Explore Collections
          </Link>
        </section>
      )}
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-3xl mx-auto px-6 py-24 text-center text-sm text-[#66635C]">
          Loading your account...
        </div>
      }
    >
      <AccountPageInner />
    </Suspense>
  );
}
