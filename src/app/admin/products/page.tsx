"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Lock,
  Plus,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import { formatINR } from "@/lib/config";

interface CollectionItem {
  id: string;
  name: string;
}

interface VariantItem {
  id: string;
  label: string;
  sku: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
}

interface ProductItem {
  id: string;
  title: string;
  slug: string;
  badge: string | null;
  collection: { id: string; name: string };
  variants: VariantItem[];
}

export default function AdminProductsPage() {
  const [passkey, setPasskey] = useState("");
  const [authed, setAuthed] = useState(false);
  const [collections, setCollections] = useState<CollectionItem[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  // Add product form
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [collectionId, setCollectionId] = useState("");
  const [imageUrl, setImageUrl] = useState("/images/hero-poshak.jpg");
  const [badge, setBadge] = useState("New");
  const [variantLabel, setVariantLabel] = useState("2 no.");
  const [variantPrice, setVariantPrice] = useState("399");
  const [variantStock, setVariantStock] = useState("10");

  // Local edits for variant stock/price
  const [edits, setEdits] = useState<Record<string, { price: string; stock: string }>>({});

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/products");
      if (res.status === 401) {
        setAuthed(false);
        return;
      }
      const data = await res.json();
      setCollections(data.collections ?? []);
      setProducts(data.products ?? []);
      if (!collectionId && data.collections?.[0]) {
        setCollectionId(data.collections[0].id);
      }
      setAuthed(true);
    } finally {
      setLoading(false);
    }
  }, [collectionId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ passkey }),
    });
    if (!res.ok) {
      setError("Incorrect admin passkey.");
      return;
    }
    setPasskey("");
    await loadData();
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setMsg("");
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: form });
      const data = await res.json();
      if (res.ok && data.url) {
        setImageUrl(data.url);
        setMsg("Image uploaded to Cloudflare R2!");
      } else {
        setMsg(data.error || "Upload failed. Paste an image URL instead.");
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSaveVariant = async (productId: string, variant: VariantItem) => {
    const draft = edits[variant.id];
    const price = Number(draft?.price ?? variant.price);
    const stock = Number(draft?.stock ?? variant.stock);
    setMsg("");
    const res = await fetch(`/api/admin/products/${productId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ variantId: variant.id, price, stock }),
    });
    if (res.ok) {
      setMsg(`Saved ${variant.label} (₹${price}, stock: ${stock}).`);
      await loadData();
    } else {
      setMsg("Failed to update variant.");
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description,
        collectionId,
        imageUrl,
        badge,
        isFeatured: true,
        variants: [
          {
            label: variantLabel,
            price: Number(variantPrice),
            stock: Number(variantStock),
          },
        ],
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setMsg(`Created "${data.product?.title}".`);
      setTitle("");
      setDescription("");
      setShowAdd(false);
      await loadData();
    } else {
      setMsg(data.error || "Could not create product.");
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"?`)) return;
    const res = await fetch(`/api/admin/products/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setMsg(`Deleted "${name}".`);
      await loadData();
    }
  };

  if (loading && products.length === 0) {
    return (
      <div className="max-w-md mx-auto px-6 py-24 text-center text-sm text-[#66635C]">
        Loading catalog manager...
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
            Product & Stock Manager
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
              className="w-full py-3 rounded-full bg-[#1B5E5A] text-white text-sm font-semibold"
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E0D8] pb-5">
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs text-[#1B5E5A] font-medium mb-1 hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Orders Dashboard
          </Link>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1F1F1D]">
            Products & Inventory
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1B5E5A] text-white text-xs font-semibold hover:bg-[#144946]"
        >
          <Plus className="w-4 h-4" /> Add New Product
        </button>
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-[#1B5E5A]/10 text-[#1B5E5A] text-xs font-medium">
          {msg}
        </div>
      )}

      {showAdd && (
        <form
          onSubmit={handleAddProduct}
          className="p-6 rounded-2xl bg-white border border-[#E5E0D8] grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <h2 className="sm:col-span-2 font-serif text-2xl font-medium text-[#1F1F1D]">
            Create Product
          </h2>
          <input
            required
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Product Title"
            className="border border-[#D8D1C6] rounded-lg px-3 py-2 text-sm"
          />
          <select
            value={collectionId}
            onChange={(e) => setCollectionId(e.target.value)}
            className="border border-[#D8D1C6] rounded-lg px-3 py-2 text-sm bg-white"
          >
            {collections.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <textarea
            required
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description"
            className="sm:col-span-2 border border-[#D8D1C6] rounded-lg px-3 py-2 text-sm"
          />
          <div className="sm:col-span-2 flex flex-col sm:flex-row gap-2">
            <input
              required
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Image URL or /images/hero-poshak.jpg"
              className="flex-1 border border-[#D8D1C6] rounded-lg px-3 py-2 text-sm"
            />
            <label className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-[#D8D1C6] bg-[#FAF9F7] hover:bg-[#F2EFEA] text-xs font-medium cursor-pointer shrink-0">
              <Upload className="w-3.5 h-3.5 text-[#1B5E5A]" />
              {uploading ? "Uploading..." : "Upload Photo (R2)"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/svg+xml"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
          </div>
          <input
            type="text"
            value={badge}
            onChange={(e) => setBadge(e.target.value)}
            placeholder="Badge (e.g. New, Festive)"
            className="border border-[#D8D1C6] rounded-lg px-3 py-2 text-sm"
          />
          <input
            required
            type="text"
            value={variantLabel}
            onChange={(e) => setVariantLabel(e.target.value)}
            placeholder="Size label (e.g. 2 no., Standard)"
            className="border border-[#D8D1C6] rounded-lg px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              required
              type="number"
              min={1}
              value={variantPrice}
              onChange={(e) => setVariantPrice(e.target.value)}
              placeholder="Price ₹"
              className="border border-[#D8D1C6] rounded-lg px-3 py-2 text-sm"
            />
            <input
              required
              type="number"
              min={0}
              value={variantStock}
              onChange={(e) => setVariantStock(e.target.value)}
              placeholder="Stock"
              className="border border-[#D8D1C6] rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2 flex gap-2">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-[#1B5E5A] text-white text-xs font-semibold"
            >
              Save Product
            </button>
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="px-5 py-2.5 rounded-full border border-[#D8D1C6] text-xs"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Product List */}
      <div className="space-y-4">
        {products.map((p) => (
          <div
            key={p.id}
            className="p-5 rounded-2xl bg-white border border-[#E5E0D8] space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEAE2] pb-3">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-[#9A7B3E] font-semibold">
                  {p.collection.name}
                </span>
                <h3 className="font-serif text-xl font-medium text-[#1F1F1D]">
                  {p.title}
                </h3>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  href={`/products/${p.slug}`}
                  className="text-xs text-[#1B5E5A] hover:underline"
                >
                  View live
                </Link>
                <button
                  type="button"
                  onClick={() => handleDeleteProduct(p.id, p.title)}
                  className="p-1.5 text-[#8C877B] hover:text-red-600"
                  aria-label="Delete product"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {p.variants.map((v) => {
                const draft = edits[v.id];
                const lowStock = v.stock <= 3;
                return (
                  <div
                    key={v.id}
                    className={`p-3 rounded-xl border text-xs flex flex-col gap-2 ${
                      lowStock
                        ? "border-amber-300 bg-amber-50/40"
                        : "border-[#EAE5DC] bg-[#FAF9F7]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#1F1F1D]">
                        {v.label} ({formatINR(v.price)})
                      </span>
                      {lowStock && (
                        <span className="inline-flex items-center gap-1 text-[10px] text-amber-800 font-semibold">
                          <AlertTriangle className="w-3 h-3" /> Low Stock
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={1}
                        value={draft?.price ?? String(v.price)}
                        onChange={(e) =>
                          setEdits((prev) => ({
                            ...prev,
                            [v.id]: {
                              price: e.target.value,
                              stock: prev[v.id]?.stock ?? String(v.stock),
                            },
                          }))
                        }
                        className="w-20 border border-[#D8D1C6] bg-white rounded px-2 py-1"
                        title="Price (INR)"
                      />
                      <input
                        type="number"
                        min={0}
                        value={draft?.stock ?? String(v.stock)}
                        onChange={(e) =>
                          setEdits((prev) => ({
                            ...prev,
                            [v.id]: {
                              price: prev[v.id]?.price ?? String(v.price),
                              stock: e.target.value,
                            },
                          }))
                        }
                        className="w-16 border border-[#D8D1C6] bg-white rounded px-2 py-1"
                        title="Stock count"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveVariant(p.id, v)}
                        className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#1E1E1C] text-white hover:bg-[#1B5E5A]"
                      >
                        <Save className="w-3 h-3" /> Save
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
