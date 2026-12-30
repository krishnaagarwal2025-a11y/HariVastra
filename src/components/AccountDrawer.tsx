"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronRight,
  Heart,
  HelpCircle,
  Info,
  LogIn,
  LogOut,
  MapPin,
  Package,
  Tag,
  Truck,
  Wallet,
  X,
} from "lucide-react";

interface AccountDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  user: { name: string; email: string } | null;
  onSignedOut: () => void;
}

export function AccountDrawer({
  isOpen,
  onClose,
  user,
  onSignedOut,
}: AccountDrawerProps) {
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const initial = user?.name?.trim()?.charAt(0).toUpperCase() || "G";

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      onSignedOut();
      onClose();
    } finally {
      setSigningOut(false);
    }
  };

  const menuItems = [
    {
      href: "/account?tab=orders",
      label: "My Orders",
      sub: "View history & order status",
      icon: Package,
    },
    {
      href: "/track-order",
      label: "Track Order",
      sub: "Live courier & AWB timeline",
      icon: Truck,
      nested: true,
    },
    {
      href: "/account?tab=addresses",
      label: "Saved Addresses",
      sub: "Manage delivery addresses",
      icon: MapPin,
    },
    {
      href: "/account?tab=offers",
      label: "Offers & Coupons",
      sub: "HARI10, SEVA50 & festive deals",
      icon: Tag,
    },
    {
      href: "/account?tab=wallet",
      label: "My Wallet",
      sub: "Hari Vastra Seva Credits",
      icon: Wallet,
    },
    {
      href: "/account?tab=wishlist",
      label: "Wishlist",
      sub: "Saved favorite items",
      icon: Heart,
    },
    {
      href: "/policies/contact",
      label: "Help & Support",
      sub: "support@harivastra.in",
      icon: HelpCircle,
    },
    {
      href: "/policies/about",
      label: "About Us",
      sub: "Our craft & story",
      icon: Info,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className="relative w-full max-w-sm bg-[#FAF9F7] h-full shadow-2xl flex flex-col"
        aria-label="Account Panel"
      >
        {/* Profile Header */}
        <div className="px-6 py-5 bg-[#1E1E1C] text-[#FAF9F7] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-full bg-[#1B5E5A] border-2 border-[#D7BE82] text-white font-serif text-xl font-semibold flex items-center justify-center shrink-0">
              {initial}
            </div>
            <div className="min-w-0">
              <p className="font-serif text-xl leading-tight truncate">
                {user ? user.name : "Guest"}
              </p>
              <p className="text-[11px] text-neutral-300 truncate">
                {user ? user.email : "Sign in to sync your orders & bag"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 text-neutral-300 hover:text-white transition-colors"
            aria-label="Close account panel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Menu List */}
        <nav className="flex-1 overflow-y-auto py-3 px-4 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-3 hover:bg-[#F2EFEA] transition-colors group ${
                  item.nested ? "ml-7 py-2.5 bg-white/70 border border-[#EAE5DC]" : ""
                }`}
              >
                <Icon
                  className={`shrink-0 ${
                    item.nested
                      ? "w-4 h-4 text-[#1B5E5A]"
                      : "w-5 h-5 text-[#1B5E5A]"
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <p
                    className={`font-medium text-[#1F1F1D] group-hover:text-[#1B5E5A] ${
                      item.nested ? "text-xs" : "text-sm"
                    }`}
                  >
                    {item.label}
                  </p>
                  <p className="text-[11px] text-[#7B776E] truncate">
                    {item.sub}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-[#B7B0A3] group-hover:text-[#1B5E5A]" />
              </Link>
            );
          })}
        </nav>

        {/* Bottom Auth Action */}
        <div className="px-5 py-4 border-t border-[#E5E0D8] bg-white">
          {user ? (
            <button
              type="button"
              disabled={signingOut}
              onClick={handleSignOut}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-full border border-[#D8D1C6] text-sm font-medium text-[#1F1F1D] hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              {signingOut ? "Signing out..." : "Sign Out"}
            </button>
          ) : (
            <Link
              href="/account"
              onClick={onClose}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-full bg-[#1B5E5A] hover:bg-[#144946] text-white text-sm font-semibold transition-colors"
            >
              <LogIn className="w-4 h-4" />
              Sign In / Create Account
            </Link>
          )}
        </div>
      </aside>
    </div>
  );
}
