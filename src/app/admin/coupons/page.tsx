"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Edit2,
  Lock,
  Plus,
  Tag,
  Trash2,
  X,
} from "lucide-react";

type DiscountType = "FREE_SHIPPING" | "PERCENT" | "FLAT";

interface Coupon {
  id: string;
  code: string;
  discountType: DiscountType;
  value: number;
  minOrder: number;
  active: boolean;
}

const TYPE_LABELS: Record<DiscountType, string> = {
  FREE_SHIPPING: "Free Shipping",
  PERCENT: "Percentage Off (%)",
  FLAT: "Flat Off (₹)",
};

export default function AdminCouponsPage() {
  const [authed, setAuthed] = useState(false);
  const [passkey, setPasskey] = useState("");
  const [loading, setLoading] = useState(true);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  // Create form state
  const [showAdd, setShowAdd] = useState(false);
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<DiscountType>("FREE_SHIPPING");
  const [value, setValue] = useState("0");
  const [minOrder, setMinOrder] = useState("0");
  const [active, setActive] = useState(true);

  // Edit form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editCode, setEditCode] = useState("");
  const [editType, setEditType] = useState<DiscountType>("FREE_SHIPPING");
  const [editValue, setEditValue] = useState("0");
  const [editMinOrder, setEditMinOrder] = useState("0");

  const loadCoupons = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/coupons");
      if (res.status === 401) {
        setAuthed(false);
        return;
      }
      const data = await res.json();
      if (res.ok) {
        setAuthed(true);
        setCoupons(data.coupons || []);
      } else {
        setError(data.error || "Could not load promo codes.");
      }
    } catch {
      setError("Network error while loading promo codes.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCoupons();
  }, [loadCoupons]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ passkey }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Invalid passkey.");
      return;
    }
    setPasskey("");
    await loadCoupons();
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    setError("");
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code,
        discountType,
        value: discountType === "FREE_SHIPPING" ? 0 : Number(value || 0),
        minOrder: Number(minOrder || 0),
        active,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setMsg(`Created promo code "${data.coupon.code}".`);
      setCode("");
      setValue("0");
      setMinOrder("0");
      setDiscountType("FREE_SHIPPING");
      setActive(true);
      setShowAdd(false);
      await loadCoupons();
    } else {
      setError(data.error || "Could not create promo code.");
    }
  };

  const handleToggleActive = async (c: Coupon) => {
    setMsg("");
    setError("");
    const res = await fetch(`/api/admin/coupons/${c.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !c.active }),
    });
    if (res.ok) {
      setMsg(`"${c.code}" is now ${!c.active ? "Active" : "Paused"}.`);
      await loadCoupons();
    } else {
      const data = await res.json();
      setError(data.error || "Could not update status.");
    }
  };

  const startEdit = (c: Coupon) => {
    setEditingId(c.id);
    setEditCode(c.code);
    setEditType(c.discountType);
    setEditValue(String(c.value));
    setEditMinOrder(String(c.minOrder));
  };

  const handleSaveEdit = async (id: string) => {
    setMsg("");
    setError("");
    const res = await fetch(`/api/admin/coupons/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: editCode,
        discountType: editType,
        value: editType === "FREE_SHIPPING" ? 0 : Number(editValue || 0),
        minOrder: Number(editMinOrder || 0),
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setMsg(`Updated promo code "${data.coupon.code}".`);
      setEditingId(null);
      await loadCoupons();
    } else {
      setError(data.error || "Could not update promo code.");
    }
  };

  const handleDelete = async (c: Coupon) => {
    if (!confirm(`Delete promo code "${c.code}"?`)) return;
    setMsg("");
    setError("");
    const res = await fetch(`/api/admin/coupons/${c.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setMsg(`Deleted promo code "${c.code}".`);
      await loadCoupons();
    } else {
      const data = await res.json();
      setError(data.error || "Could not delete promo code.");
    }
  };

  if (loading && coupons.length === 0) {
    return (
      <div className="max-w-md mx-auto px-6 py-24 text-center text-sm text-[#66635C]">
        Loading promo codes...
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="max-w-md mx-auto px-6 py-20">
        <div className="p-8 rounded-2xl bg-white border border-[#E5E0D8] text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#1B5E5A]/10 text-[#1B5E5A] mx-auto flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="font-serif text-3xl font-medium text-[#1F1F1D]">
            Promo Codes Manager
          </h1>
          <form onSubmit={handleLogin} className="space-y-3">
            <input
              type="password"
              required
              value={passkey}
              onChange={(e) => setPasskey(e.target.value)}
              placeholder="Enter admin passkey"
              className="w-full border border-[#D8D1C6] rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#1B5E5A]"
            />
            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[#1B5E5A] text-white text-sm font-semibold hover:bg-[#144946]"
            >
              Sign In
            </button>
          </form>
          {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E0D8] pb-5">
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs text-[#1B5E5A] font-medium mb-1 hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Orders Dashboard
          </Link>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1F1F1D]">
            Promo Codes & Coupons
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1B5E5A] text-white text-xs font-semibold hover:bg-[#144946]"
        >
          {showAdd ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showAdd ? "Close Form" : "Add Promo Code"}
        </button>
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" /> {msg}
        </div>
      )}
      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
          {error}
        </div>
      )}

      {showAdd && (
        <form
          onSubmit={handleCreate}
          className="p-6 rounded-2xl bg-white border border-[#E5E0D8] grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <h2 className="sm:col-span-2 font-serif text-2xl font-medium text-[#1F1F1D]">
            Create New Promo Code
          </h2>
          <div>
            <label className="text-xs font-medium text-[#4A4741] block mb-1">
              Promo Code *
            </label>
            <input
              required
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="e.g. FREESHIP or HARI10"
              className="w-full border border-[#D8D1C6] rounded-lg px-3.5 py-2.5 text-sm uppercase outline-none focus:border-[#1B5E5A]"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-[#4A4741] block mb-1">
              Discount Type *
            </label>
            <select
              value={discountType}
              onChange={(e) => setDiscountType(e.target.value as DiscountType)}
              className="w-full border border-[#D8D1C6] rounded-lg px-3.5 py-2.5 text-sm bg-white outline-none focus:border-[#1B5E5A]"
            >
              <option value="FREE_SHIPPING">Free Shipping (₹0 shipping)</option>
              <option value="PERCENT">Percentage Off (%)</option>
              <option value="FLAT">Flat Discount (₹)</option>
            </select>
          </div>
          {discountType !== "FREE_SHIPPING" && (
            <div>
              <label className="text-xs font-medium text-[#4A4741] block mb-1">
                {discountType === "PERCENT" ? "Discount % (1–90) *" : "Discount Amount (₹) *"}
              </label>
              <input
                required
                type="number"
                min={1}
                max={discountType === "PERCENT" ? 90 : undefined}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="w-full border border-[#D8D1C6] rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#1B5E5A]"
              />
            </div>
          )}
          <div>
            <label className="text-xs font-medium text-[#4A4741] block mb-1">
              Minimum Order Value (₹)
            </label>
            <input
              type="number"
              min={0}
              value={minOrder}
              onChange={(e) => setMinOrder(e.target.value)}
              placeholder="0 for any price"
              className="w-full border border-[#D8D1C6] rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#1B5E5A]"
            />
          </div>
          <label className="sm:col-span-2 inline-flex items-center gap-2 text-xs text-[#4A4741] cursor-pointer">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="accent-[#1B5E5A]"
            />
            Active immediately (customers can use it right away)
          </label>
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-[#1B5E5A] text-white text-xs font-semibold hover:bg-[#144946]"
            >
              Save Promo Code
            </button>
          </div>
        </form>
      )}

      {/* Coupons List */}
      <div className="space-y-3">
        {coupons.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-2xl border border-[#E5E0D8]">
            <Tag className="w-8 h-8 text-[#9A7B3E] mx-auto mb-2" />
            <p className="font-serif text-xl text-[#1F1F1D]">No promo codes yet</p>
            <p className="text-xs text-[#66635C] mt-1">
              Click &ldquo;Add Promo Code&rdquo; above to create one.
            </p>
          </div>
        ) : (
          coupons.map((c) => {
            const isEditing = editingId === c.id;
            return (
              <div
                key={c.id}
                className="p-5 rounded-2xl bg-white border border-[#E5E0D8] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                {isEditing ? (
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <input
                      type="text"
                      value={editCode}
                      onChange={(e) => setEditCode(e.target.value.toUpperCase())}
                      className="border border-[#D8D1C6] rounded-lg px-3 py-2 text-sm uppercase outline-none focus:border-[#1B5E5A]"
                    />
                    <select
                      value={editType}
                      onChange={(e) => setEditType(e.target.value as DiscountType)}
                      className="border border-[#D8D1C6] rounded-lg px-3 py-2 text-sm bg-white outline-none focus:border-[#1B5E5A]"
                    >
                      <option value="FREE_SHIPPING">Free Shipping</option>
                      <option value="PERCENT">Percentage (%)</option>
                      <option value="FLAT">Flat (₹)</option>
                    </select>
                    <input
                      type="number"
                      min={0}
                      disabled={editType === "FREE_SHIPPING"}
                      value={editType === "FREE_SHIPPING" ? "0" : editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      placeholder="Value"
                      className="border border-[#D8D1C6] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#1B5E5A] disabled:bg-[#F5F2EC]"
                    />
                    <input
                      type="number"
                      min={0}
                      value={editMinOrder}
                      onChange={(e) => setEditMinOrder(e.target.value)}
                      placeholder="Min order ₹"
                      className="border border-[#D8D1C6] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#1B5E5A]"
                    />
                  </div>
                ) : (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF9F7] border border-[#E5E0D8] font-mono text-sm font-semibold text-[#1F1F1D]">
                        <Tag className="w-3.5 h-3.5 text-[#1B5E5A]" /> {c.code}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                          c.active
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-neutral-100 text-neutral-500 border border-neutral-200"
                        }`}
                      >
                        {c.active ? "Active" : "Paused"}
                      </span>
                    </div>
                    <p className="text-xs text-[#66635C]">
                      {c.discountType === "FREE_SHIPPING"
                        ? "Free shipping (₹0 delivery fee)"
                        : c.discountType === "PERCENT"
                        ? `${c.value}% off order subtotal`
                        : `₹${c.value} flat discount`}
                      {" • "}
                      {c.minOrder > 0 ? `Min order ₹${c.minOrder}` : "Valid on any order value"}
                      {" • "}
                      <span className="text-[#8C877B]">{TYPE_LABELS[c.discountType]}</span>
                    </p>
                  </div>
                )}

                <div className="flex items-center gap-2 shrink-0">
                  {isEditing ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(c.id)}
                        className="px-4 py-1.5 rounded-full bg-[#1B5E5A] text-white text-xs font-semibold hover:bg-[#144946]"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="px-3 py-1.5 rounded-full border border-[#D8D1C6] text-xs text-[#5C5951] hover:bg-[#F2EFEA]"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => handleToggleActive(c)}
                        className="px-3 py-1.5 rounded-full border border-[#D8D1C6] text-xs font-medium text-[#1F1F1D] hover:bg-[#F2EFEA]"
                      >
                        {c.active ? "Pause" : "Activate"}
                      </button>
                      <button
                        type="button"
                        onClick={() => startEdit(c)}
                        className="p-2 rounded-full border border-[#D8D1C6] text-[#5C5951] hover:bg-[#F2EFEA]"
                        aria-label={`Edit ${c.code}`}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(c)}
                        className="p-2 rounded-full border border-red-200 text-red-600 hover:bg-red-50"
                        aria-label={`Delete ${c.code}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
