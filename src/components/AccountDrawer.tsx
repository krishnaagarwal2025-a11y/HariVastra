"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";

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
    { href: "/account?tab=orders", label: "My Orders" },
    { href: "/track-order", label: "Track Order", nested: true },
    { href: "/account?tab=addresses", label: "Saved Addresses" },
    { href: "/account?tab=offers", label: "Offers" },
    { href: "/account?tab=wallet", label: "My Wallet" },
    { href: "/account?tab=wishlist", label: "Wishlist" },
    { href: "/policies/contact", label: "Help & Support" },
    { href: "/policies/about", label: "About Us" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-black/30"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className="relative w-full max-w-[300px] sm:max-w-[320px] bg-white h-full shadow-xl flex flex-col px-7 py-8"
        style={{ fontFamily: "var(--font-account), 'Montserrat', sans-serif" }}
        aria-label="Account Panel"
      >
        {/* Header matching clean geometric sans-serif style */}
        <div className="flex items-start justify-between mb-6">
          <div className="min-w-0">
            <h2
              className="text-[22px] font-bold leading-tight text-[#5F6368] tracking-[-0.01em]"
              style={{ fontFamily: "var(--font-account), 'Montserrat', sans-serif" }}
            >
              My Account
            </h2>
            <p className="text-[15px] font-normal text-[#5F6368] mt-1 truncate">
              {user ? user.email : "Guest"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 -mr-1 rounded-full text-[#80868B] hover:text-[#3C4043] hover:bg-[#F5F5F5] transition-colors"
            aria-label="Close account panel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Clean Minimal Menu List */}
        <nav className="flex-1 overflow-y-auto flex flex-col">
          {menuItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={`block transition-colors hover:text-[#0A1633] ${
                item.nested
                  ? "pl-4 py-2 text-[14px] font-normal text-[#7B8085]"
                  : "py-3.5 text-[16px] font-normal text-[#5F6368]"
              }`}
            >
              {item.label}
            </Link>
          ))}

          {user ? (
            <button
              type="button"
              disabled={signingOut}
              onClick={handleSignOut}
              className="text-left py-3.5 text-[16px] font-normal text-[#5F6368] hover:text-red-600 transition-colors"
            >
              {signingOut ? "Logging Out..." : "Log Out"}
            </button>
          ) : (
            <Link
              href="/account"
              onClick={onClose}
              className="block py-3.5 text-[16px] font-medium text-[#0A1633] hover:text-[#1B5E5A] transition-colors"
            >
              Sign In
            </Link>
          )}
        </nav>
      </aside>
    </div>
  );
}
