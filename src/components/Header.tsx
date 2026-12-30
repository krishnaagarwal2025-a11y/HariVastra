"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  Menu,
  Search,
  ShoppingCart,
  X,
} from "lucide-react";
import { ANNOUNCEMENTS, formatINR } from "@/lib/config";
import { BrandLogo } from "./BrandLogo";
import { useCart } from "./CartContext";
import { AccountDrawer } from "./AccountDrawer";

interface SearchHit {
  id: string;
  title: string;
  slug: string;
  imageUrl: string;
  minPrice: number;
  collectionName: string;
}

export function Header() {
  const { itemCount, openCart, refreshFromServer } = useCart();
  const [announceIdx, setAnnounceIdx] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchHit[]>([]);
  const [searching, setSearching] = useState(false);

  const loadUser = async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        setUser(data.user ? { name: data.user.name, email: data.user.email } : null);
      }
    } catch {
      // ignore offline
    }
  };

  useEffect(() => {
    loadUser();
    const timer = setInterval(() => {
      setAnnounceIdx((prev) => (prev + 1) % ANNOUNCEMENTS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (accountOpen) {
      loadUser();
    }
  }, [accountOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      return;
    }
    const handle = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`);
        if (res.ok) {
          const data = await res.json();
          setResults(data.products ?? []);
        }
      } finally {
        setSearching(false);
      }
    }, 250);
    return () => clearTimeout(handle);
  }, [query, searchOpen]);

  const initial = user?.name?.trim()?.charAt(0).toUpperCase() || "G";

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/collections/laddoo-gopal-poshak", label: "Laddoo Gopal" },
    { href: "/collections/radharani-poshak", label: "Radharani" },
    { href: "/collections/deity-jewellery", label: "Jewellery" },
    { href: "/collections/wooden-collection", label: "Wooden & Jhoola" },
    { href: "/collections/all", label: "All Products" },
  ];

  return (
    <>
      {/* Rotating Announcement Bar */}
      <div className="bg-[#1E1E1C] text-[#FAF9F7] text-xs tracking-wide py-2 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() =>
              setAnnounceIdx(
                (prev) => (prev - 1 + ANNOUNCEMENTS.length) % ANNOUNCEMENTS.length
              )
            }
            className="p-1 text-neutral-400 hover:text-white transition-colors"
            aria-label="Previous announcement"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <p className="text-center font-medium truncate">
            {ANNOUNCEMENTS[announceIdx]}
          </p>
          <button
            type="button"
            onClick={() =>
              setAnnounceIdx((prev) => (prev + 1) % ANNOUNCEMENTS.length)
            }
            className="p-1 text-neutral-400 hover:text-white transition-colors"
            aria-label="Next announcement"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 bg-[#FAF9F7]/95 backdrop-blur-md border-b border-[#E5E0D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-20 flex items-center justify-between gap-4">
            {/* Left: Menu (mobile) + Search */}
            <div className="flex items-center gap-2 sm:gap-3 flex-1">
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                className="p-2 -ml-2 text-[#1F1F1D] hover:bg-[#F2EFEA] rounded-full transition-colors lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="inline-flex items-center gap-2 p-2 text-[#1F1F1D] hover:bg-[#F2EFEA] rounded-full transition-colors"
                aria-label="Search products"
              >
                <Search className="w-5 h-5" />
                <span className="hidden md:inline text-xs text-[#66635C]">
                  Search poshaks...
                </span>
              </button>
            </div>

            {/* Center: Brand Logo */}
            <div className="shrink-0">
              <BrandLogo />
            </div>

            {/* Right: Cart (left of Account) + Circular Account Initial Avatar */}
            <div className="flex items-center justify-end gap-2 sm:gap-3 flex-1">
              <button
                type="button"
                onClick={openCart}
                className="relative p-2 text-[#1F1F1D] hover:bg-[#F2EFEA] rounded-full transition-colors"
                aria-label="Open shopping cart"
                title="Shopping Cart"
              >
                <ShoppingCart className="w-5 h-5" />
                {itemCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#1B5E5A] text-white text-[10px] font-semibold flex items-center justify-center">
                    {itemCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setAccountOpen(true)}
                className="w-9 h-9 rounded-full bg-[#1B5E5A] hover:bg-[#144946] text-white font-semibold text-sm flex items-center justify-center transition-colors shadow-sm border border-[#D7BE82]/60 shrink-0"
                title={user ? `${user.name} — Account` : "Guest — Account"}
                aria-label="Open account panel"
              >
                {initial}
              </button>
            </div>
          </div>

          {/* Desktop Navigation Bar */}
          <nav
            className="hidden lg:flex items-center justify-center gap-8 pb-3 text-[13px] tracking-wide text-[#3B3935]"
            aria-label="Main navigation"
          >
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="hover:text-[#1B5E5A] transition-colors font-medium relative after:content-[''] after:block after:h-[1.5px] after:bg-[#1B5E5A] after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:origin-left"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMenuOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] h-full bg-[#FAF9F7] shadow-xl flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5E0D8]">
              <BrandLogo />
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="p-2 hover:bg-[#F2EFEA] rounded-full"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-4 px-5 flex flex-col gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="py-3 text-base font-medium text-[#1F1F1D] border-b border-[#EFEAE2] hover:text-[#1B5E5A]"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/returns"
                onClick={() => setMenuOpen(false)}
                className="py-3 text-base font-medium text-[#1F1F1D] border-b border-[#EFEAE2] hover:text-[#1B5E5A]"
              >
                Return & Exchange
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Slide-out Account Panel */}
      <AccountDrawer
        isOpen={accountOpen}
        onClose={() => setAccountOpen(false)}
        user={user}
        onSignedOut={async () => {
          setUser(null);
          await refreshFromServer();
        }}
      />

      {/* Live Predictive Search Overlay */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex flex-col">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setSearchOpen(false)}
          />
          <div className="relative bg-[#FAF9F7] border-b border-[#E5E0D8] shadow-xl w-full">
            <div className="max-w-3xl mx-auto px-4 py-5">
              <div className="flex items-center gap-3 border border-[#D8D1C6] bg-white rounded-full px-4 py-2.5">
                <Search className="w-5 h-5 text-[#66635C]" />
                <input
                  autoFocus
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search Laddoo Gopal poshak, Radharani, jewellery, jhoola..."
                  className="w-full bg-transparent outline-none text-sm text-[#1F1F1D]"
                />
                <button
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    setQuery("");
                  }}
                  className="p-1 text-[#66635C] hover:text-[#1F1F1D]"
                  aria-label="Close search"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {query.trim() && (
                <div className="mt-4 max-h-80 overflow-y-auto divide-y divide-[#EFEAE2]">
                  {searching && (
                    <p className="py-4 text-sm text-[#66635C]">Searching...</p>
                  )}
                  {!searching && results.length === 0 && (
                    <p className="py-4 text-sm text-[#66635C]">
                      No products matched &ldquo;{query}&rdquo;.
                    </p>
                  )}
                  {!searching &&
                    results.map((item) => (
                      <Link
                        key={item.id}
                        href={`/products/${item.slug}`}
                        onClick={() => setSearchOpen(false)}
                        className="flex items-center gap-4 py-3 hover:bg-[#F2EFEA]/60 px-2 rounded-lg transition-colors"
                      >
                        <div className="relative w-14 h-14 rounded-md overflow-hidden bg-[#F2EFEA] shrink-0">
                          <Image
                            src={item.imageUrl}
                            alt={item.title}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-[#1F1F1D] truncate">
                            {item.title}
                          </p>
                          <p className="text-xs text-[#66635C]">
                            {item.collectionName}
                          </p>
                        </div>
                        <p className="text-sm font-semibold text-[#1B5E5A]">
                          {formatINR(item.minPrice)}
                        </p>
                      </Link>
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
