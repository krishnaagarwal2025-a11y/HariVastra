"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { STORE_CONFIG, formatINR } from "@/lib/config";
import { useCart } from "./CartContext";

export function CartDrawer() {
  const { items, isOpen, closeCart, updateQuantity, removeItem, subtotal } =
    useCart();

  if (!isOpen) return null;

  const remainingForFree = Math.max(
    0,
    STORE_CONFIG.freeShippingThreshold - subtotal
  );
  const progress = Math.min(
    100,
    Math.round((subtotal / STORE_CONFIG.freeShippingThreshold) * 100)
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/40" onClick={closeCart} />
      <aside className="relative w-full max-w-md bg-[#FAF9F7] h-full shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E5E0D8] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#1B5E5A]" />
            <h2 className="font-serif text-xl font-semibold text-[#1F1F1D]">
              Your Seva Bag
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="p-2 hover:bg-[#F2EFEA] rounded-full transition-colors"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        <div className="px-6 py-3 bg-[#F2EFEA] border-b border-[#E5E0D8]">
          <p className="text-xs text-[#3B3935] mb-1.5 font-medium">
            {remainingForFree === 0
              ? "🎉 Congratulations! You unlocked FREE prepaid delivery!"
              : `Add ${formatINR(remainingForFree)} more for FREE prepaid delivery`}
          </p>
          <div className="w-full h-1.5 bg-[#E0DAD0] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#1B5E5A] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-12 h-12 text-[#C8C1B4] mb-3" />
              <p className="font-serif text-xl text-[#1F1F1D] mb-1">
                Your bag is empty
              </p>
              <p className="text-sm text-[#66635C] mb-6">
                Explore handcrafted poshaks, jewellery & wooden temple essentials.
              </p>
              <Link
                href="/collections/all"
                onClick={closeCart}
                className="px-6 py-2.5 rounded-full bg-[#1E1E1C] text-white text-sm font-medium hover:bg-[#1B5E5A] transition-colors"
              >
                Browse Collections
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-[#E5E0D8]">
              {items.map((item) => (
                <li key={item.variantId} className="py-4 flex gap-4">
                  <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-[#F2EFEA] shrink-0">
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={closeCart}
                          className="text-sm font-medium text-[#1F1F1D] hover:text-[#1B5E5A] line-clamp-2"
                        >
                          {item.title}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeItem(item.variantId)}
                          className="text-[#888378] hover:text-red-600 p-0.5"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-[#66635C] mt-0.5">
                        Size: {item.variantLabel}
                      </p>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <div className="inline-flex items-center border border-[#D8D1C6] rounded-full bg-white">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.variantId, item.quantity - 1)
                          }
                          className="p-1.5 text-[#1F1F1D] hover:text-[#1B5E5A]"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-medium">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.variantId, item.quantity + 1)
                          }
                          className="p-1.5 text-[#1F1F1D] hover:text-[#1B5E5A]"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-[#1F1F1D]">
                        {formatINR(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-[#E5E0D8] bg-white space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#66635C]">Subtotal</span>
              <span className="font-semibold text-base text-[#1F1F1D]">
                {formatINR(subtotal)}
              </span>
            </div>
            <p className="text-xs text-[#66635C]">
              Shipping & COD charges (if applicable) are calculated at checkout.
            </p>
            <div className="flex flex-col gap-2 pt-1">
              <Link
                href="/checkout"
                onClick={closeCart}
                className="w-full py-3 rounded-full bg-[#1B5E5A] hover:bg-[#144946] text-white text-center text-sm font-medium tracking-wide transition-colors"
              >
                Proceed to Checkout
              </Link>
              <button
                type="button"
                onClick={closeCart}
                className="w-full py-2.5 rounded-full border border-[#D8D1C6] text-[#1F1F1D] text-sm font-medium hover:bg-[#F2EFEA] transition-colors"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
