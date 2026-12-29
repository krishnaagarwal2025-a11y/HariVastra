"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  MapPin,
  Minus,
  Plus,
  Ruler,
  ShieldCheck,
  Star,
  Truck,
  X,
} from "lucide-react";
import { SIZE_CHART_LADDOO_GOPAL, formatINR } from "@/lib/config";
import { useCart } from "./CartContext";

interface Variant {
  id: string;
  label: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  sku: string;
}

interface ReviewItem {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  verified: boolean;
  createdAt: string;
}

interface ProductDetailProps {
  id: string;
  title: string;
  slug: string;
  description: string;
  material?: string | null;
  careNote?: string | null;
  dispatchNote: string;
  collectionName: string;
  images: string[];
  variants: Variant[];
  initialReviews: ReviewItem[];
}

export function ProductDetailClient({
  id,
  title,
  slug,
  description,
  material,
  careNote,
  dispatchNote,
  collectionName,
  images,
  variants,
  initialReviews,
}: ProductDetailProps) {
  const router = useRouter();
  const { addItem } = useCart();

  const [activeImg, setActiveImg] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState(
    variants.find((v) => v.stock > 0)?.id ?? variants[0]?.id ?? ""
  );
  const [quantity, setQuantity] = useState(1);
  const [sizeChartOpen, setSizeChartOpen] = useState(false);

  // PIN code serviceability checker
  const [pincode, setPincode] = useState("");
  const [pinResult, setPinResult] = useState<{
    serviceable: boolean;
    message: string;
  } | null>(null);
  const [checkingPin, setCheckingPin] = useState(false);

  // Reviews state
  const [reviews, setReviews] = useState<ReviewItem[]>(initialReviews);
  const [authorName, setAuthorName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewMsg, setReviewMsg] = useState("");

  const activeVariant =
    variants.find((v) => v.id === selectedVariantId) ?? variants[0];

  const handleAddToCart = (buyNow = false) => {
    if (!activeVariant || activeVariant.stock <= 0) return;
    addItem({
      productId: id,
      variantId: activeVariant.id,
      slug,
      title,
      variantLabel: activeVariant.label,
      price: activeVariant.price,
      compareAtPrice: activeVariant.compareAtPrice,
      imageUrl: images[0],
      quantity,
      maxStock: activeVariant.stock,
    });
    if (buyNow) {
      router.push("/checkout");
    }
  };

  const handleCheckPin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pincode.trim()) return;
    setCheckingPin(true);
    setPinResult(null);
    try {
      const res = await fetch(
        `/api/shipping/serviceability?pincode=${encodeURIComponent(pincode.trim())}&cod=true`
      );
      const data = await res.json();
      setPinResult({
        serviceable: Boolean(data.serviceable),
        message: data.message || "Checked delivery availability.",
      });
    } finally {
      setCheckingPin(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewMsg("");
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: id, authorName, rating, comment }),
    });
    const data = await res.json();
    if (res.ok && data.review) {
      setReviews((prev) => [data.review, ...prev]);
      setAuthorName("");
      setComment("");
      setRating(5);
      setReviewMsg("Thank you! Your review has been published.");
    } else {
      setReviewMsg(data.error || "Could not submit review.");
    }
  };

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
      : "5.0";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Left: Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-[#F2EFEA] border border-[#E5E0D8]">
            <Image
              src={images[activeImg]}
              alt={title}
              fill
              priority
              className="object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="flex gap-3">
              {images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveImg(i)}
                  className={`relative w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                    activeImg === i ? "border-[#1B5E5A]" : "border-[#E5E0D8]"
                  }`}
                >
                  <Image src={img} alt={`${title} ${i + 1}`} fill className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Info & Controls */}
        <div className="lg:col-span-6 flex flex-col">
          <p className="text-xs uppercase tracking-[0.18em] text-[#9A7B3E] font-semibold">
            {collectionName}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1F1F1D] mt-1 leading-tight">
            {title}
          </h1>

          {/* Rating Summary */}
          <div className="flex items-center gap-2 mt-2 text-xs text-[#66635C]">
            <div className="flex items-center text-[#9A7B3E]">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className="w-3.5 h-3.5 fill-current"
                />
              ))}
            </div>
            <span className="font-semibold text-[#1F1F1D]">{avgRating}</span>
            <span>({reviews.length} reviews)</span>
          </div>

          {/* Price */}
          {activeVariant && (
            <div className="flex items-baseline gap-3 mt-5">
              <span className="text-2xl sm:text-3xl font-semibold text-[#1F1F1D]">
                {formatINR(activeVariant.price)}
              </span>
              {activeVariant.compareAtPrice &&
                activeVariant.compareAtPrice > activeVariant.price && (
                  <>
                    <span className="text-base text-[#8C877B] line-through">
                      {formatINR(activeVariant.compareAtPrice)}
                    </span>
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#1B5E5A]/10 text-[#1B5E5A]">
                      Save {formatINR(activeVariant.compareAtPrice - activeVariant.price)}
                    </span>
                  </>
                )}
            </div>
          )}
          <p className="text-[11px] text-[#66635C] mt-1">
            Inclusive of all taxes • Free shipping on prepaid orders ₹500+
          </p>

          {/* Size Selector */}
          <div className="mt-7">
            <div className="flex items-center justify-between mb-2.5">
              <label className="text-xs uppercase tracking-wider font-semibold text-[#1F1F1D]">
                Select Size: <span className="text-[#1B5E5A]">{activeVariant?.label}</span>
              </label>
              <button
                type="button"
                onClick={() => setSizeChartOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1B5E5A] hover:underline"
              >
                <Ruler className="w-3.5 h-3.5" />
                Size Chart
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {variants.map((v) => {
                const selected = v.id === activeVariant?.id;
                const out = v.stock <= 0;
                return (
                  <button
                    key={v.id}
                    type="button"
                    disabled={out}
                    onClick={() => setSelectedVariantId(v.id)}
                    className={`px-4 py-2 rounded-full text-xs font-medium border transition-colors ${
                      selected
                        ? "bg-[#1E1E1C] text-white border-[#1E1E1C]"
                        : out
                        ? "bg-[#F2EFEA] text-[#A8A39A] border-[#E5E0D8] line-through cursor-not-allowed"
                        : "bg-white text-[#1F1F1D] border-[#D8D1C6] hover:border-[#1B5E5A]"
                    }`}
                  >
                    {v.label}
                  </button>
                );
              })}
            </div>
            {activeVariant && activeVariant.stock > 0 && activeVariant.stock <= 5 && (
              <p className="text-xs text-amber-700 mt-2 font-medium">
                Hurry — only {activeVariant.stock} left in stock for this size!
              </p>
            )}
          </div>

          {/* Quantity + Buttons */}
          <div className="mt-7 flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-[#D8D1C6] rounded-full bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-3 hover:text-[#1B5E5A]"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-medium">{quantity}</span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) =>
                      Math.min(activeVariant?.stock || 1, q + 1)
                    )
                  }
                  className="p-3 hover:text-[#1B5E5A]"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <button
                type="button"
                disabled={!activeVariant || activeVariant.stock <= 0}
                onClick={() => handleAddToCart(false)}
                className="flex-1 py-3.5 rounded-full border border-[#1E1E1C] text-[#1E1E1C] text-sm font-semibold hover:bg-[#F2EFEA] transition-colors disabled:opacity-50"
              >
                {activeVariant && activeVariant.stock > 0 ? "Add to Bag" : "Sold Out"}
              </button>
            </div>
            <button
              type="button"
              disabled={!activeVariant || activeVariant.stock <= 0}
              onClick={() => handleAddToCart(true)}
              className="w-full py-3.5 rounded-full bg-[#1B5E5A] hover:bg-[#144946] text-white text-sm font-semibold tracking-wide transition-colors disabled:opacity-50"
            >
              Buy It Now
            </button>
          </div>

          {/* Delivery & PIN Check */}
          <div className="mt-7 p-4 rounded-xl bg-white border border-[#E5E0D8] space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1F1F1D]">
              <MapPin className="w-4 h-4 text-[#1B5E5A]" />
              Check Delivery Availability & ETA
            </div>
            <form onSubmit={handleCheckPin} className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 6-digit PIN code"
                className="flex-1 border border-[#D8D1C6] rounded-full px-4 py-2 text-xs outline-none focus:border-[#1B5E5A]"
              />
              <button
                type="submit"
                disabled={checkingPin}
                className="px-5 py-2 rounded-full bg-[#1E1E1C] text-white text-xs font-medium hover:bg-[#1B5E5A] transition-colors"
              >
                {checkingPin ? "Checking..." : "Check"}
              </button>
            </form>
            {pinResult && (
              <p
                className={`text-xs font-medium ${
                  pinResult.serviceable ? "text-[#1B5E5A]" : "text-red-600"
                }`}
              >
                {pinResult.message}
              </p>
            )}

            <div className="pt-2 border-t border-[#F0ECE4] grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] text-[#5C5951]">
              <span className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-[#1B5E5A]" /> Free shipping ₹500+
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#1B5E5A]" /> COD Available
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1B5E5A]" /> {dispatchNote}
              </span>
            </div>
          </div>

          {/* Description & Care */}
          <div className="mt-7 space-y-4 border-t border-[#E5E0D8] pt-6 text-sm text-[#4A4741] leading-relaxed">
            <div>
              <h2 className="font-serif text-xl font-medium text-[#1F1F1D] mb-1.5">
                Product Description
              </h2>
              <p>{description}</p>
            </div>
            {material && (
              <p className="text-xs">
                <strong className="text-[#1F1F1D]">Material:</strong> {material}
              </p>
            )}
            {careNote && (
              <p className="text-xs">
                <strong className="text-[#1F1F1D]">Care Instructions:</strong> {careNote}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Customer Reviews */}
      <section className="mt-16 pt-12 border-t border-[#E5E0D8]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <h2 className="font-serif text-3xl font-medium text-[#1F1F1D]">
              Devotee Reviews
            </h2>
            <p className="text-sm text-[#66635C] mt-1 mb-6">
              Share your experience with Hari Vastra.
            </p>
            <form
              onSubmit={handleReviewSubmit}
              className="p-5 rounded-xl bg-white border border-[#E5E0D8] space-y-3"
            >
              <input
                type="text"
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Your name"
                className="w-full border border-[#D8D1C6] rounded-lg px-3.5 py-2 text-sm outline-none focus:border-[#1B5E5A]"
              />
              <div className="flex items-center gap-2 text-xs">
                <span className="text-[#66635C]">Rating:</span>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={`p-0.5 ${
                      star <= rating ? "text-[#9A7B3E]" : "text-neutral-300"
                    }`}
                  >
                    <Star className="w-5 h-5 fill-current" />
                  </button>
                ))}
              </div>
              <textarea
                required
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="How was the fitting, fabric, and packaging?"
                className="w-full border border-[#D8D1C6] rounded-lg px-3.5 py-2 text-sm outline-none focus:border-[#1B5E5A]"
              />
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-[#1E1E1C] text-white text-xs font-medium hover:bg-[#1B5E5A] transition-colors"
              >
                Submit Review
              </button>
              {reviewMsg && (
                <p className="text-xs text-[#1B5E5A] font-medium">{reviewMsg}</p>
              )}
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {reviews.length === 0 ? (
              <p className="text-sm text-[#66635C]">
                No reviews yet. Be the first to review this piece!
              </p>
            ) : (
              reviews.map((r) => (
                <div
                  key={r.id}
                  className="p-5 rounded-xl bg-white border border-[#E5E0D8]"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[#1F1F1D]">
                        {r.authorName}
                      </span>
                      {r.verified && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#1B5E5A]/10 text-[#1B5E5A] font-medium">
                          Verified Buyer
                        </span>
                      )}
                    </div>
                    <div className="flex text-[#9A7B3E]">
                      {Array.from({ length: r.rating }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-[#4A4741] leading-relaxed">
                    {r.comment}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Size Chart Modal */}
      {sizeChartOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setSizeChartOpen(false)}
          />
          <div className="relative bg-[#FAF9F7] rounded-2xl border border-[#E5E0D8] max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif text-2xl font-medium text-[#1F1F1D]">
                Laddoo Gopal Size Chart
              </h3>
              <button
                type="button"
                onClick={() => setSizeChartOpen(false)}
                className="p-1.5 rounded-full hover:bg-[#F2EFEA]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-[#D8D1C6] text-[#66635C]">
                  <th className="py-2 font-semibold">Size No.</th>
                  <th className="py-2 font-semibold">Idol Height</th>
                  <th className="py-2 font-semibold">Dress Diameter</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE5DC]">
                {SIZE_CHART_LADDOO_GOPAL.map((row) => (
                  <tr key={row.size}>
                    <td className="py-2.5 font-semibold text-[#1B5E5A]">
                      {row.size}
                    </td>
                    <td className="py-2.5 text-[#3B3935]">{row.idolHeight}</td>
                    <td className="py-2.5 text-[#3B3935]">{row.gheraDiameter}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-[11px] text-[#66635C] mt-4">
              Tip: Measure your deity idol from head to toe while seated to select the best fitting poshak size.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
