"use client";

import React, { useCallback, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ExternalLink,
  Lock,
  Package,
  RefreshCw,
  ShieldAlert,
  Truck,
} from "lucide-react";
import { formatINR } from "@/lib/config";

interface AdminOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  city: string;
  state: string;
  pincode: string;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
  items: Array<{ id: string; title: string; variantLabel: string; quantity: number }>;
  shipment: {
    id: string;
    courierName: string;
    awbCode: string;
    currentStatus: string;
  } | null;
}

interface AdminResponse {
  integrations: {
    razorpayLive: boolean;
    shiprocketLive: boolean;
  };
  stats: {
    totalOrders: number;
    totalRevenue: number;
    pendingShipment: number;
    productsCount: number;
    subscribersCount: number;
    openReturns: number;
  };
  orders: AdminOrder[];
  returns: Array<{
    id: string;
    orderNumber: string;
    phone: string;
    reason: string;
    details: string;
    status: string;
    createdAt: string;
  }>;
}

export default function AdminPage() {
  const [passkey, setPasskey] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [data, setData] = useState<AdminResponse | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [actionMsg, setActionMsg] = useState("");

  const loadDashboard = useCallback(async (key: string) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/orders", {
        headers: { "x-admin-passkey": key },
      });
      if (res.status === 401) {
        setError("Incorrect admin passkey. (Default local key: harivastra2026)");
        setAuthenticated(false);
        return;
      }
      const json = await res.json();
      setData(json);
      setAuthenticated(true);
    } catch {
      setError("Unable to load admin dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  const handleShip = async (orderId: string, orderNumber: string) => {
    setActionMsg("");
    const res = await fetch(`/api/admin/orders/${orderId}/ship`, {
      method: "POST",
      headers: { "x-admin-passkey": passkey },
    });
    const json = await res.json();
    if (res.ok) {
      setActionMsg(
        `Shipment created for ${orderNumber} — AWB: ${json.shipment?.awbCode}`
      );
      await loadDashboard(passkey);
    } else {
      setActionMsg(json.error || "Failed to create shipment.");
    }
  };

  const handleStatusUpdate = async (
    orderId: string,
    orderNumber: string,
    orderStatus: string
  ) => {
    setActionMsg("");
    const res = await fetch(`/api/admin/orders/${orderId}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-admin-passkey": passkey,
      },
      body: JSON.stringify({ orderStatus }),
    });
    if (res.ok) {
      setActionMsg(`Updated ${orderNumber} to ${orderStatus.replace(/_/g, " ")}.`);
      await loadDashboard(passkey);
    } else {
      setActionMsg("Failed to update order status.");
    }
  };

  if (!authenticated || !data) {
    return (
      <div className="max-w-md mx-auto px-6 py-20">
        <div className="p-8 rounded-2xl bg-white border border-[#E5E0D8] text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#1B5E5A]/10 text-[#1B5E5A] mx-auto flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="font-serif text-3xl font-medium text-[#1F1F1D]">
            Merchant Admin
          </h1>
          <p className="text-xs text-[#66635C]">
            Manage orders, generate courier AWBs, and update live delivery tracking.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadDashboard(passkey);
            }}
            className="space-y-3 pt-2"
          >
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
              disabled={loading}
              className="w-full py-3 rounded-full bg-[#1B5E5A] text-white text-sm font-semibold hover:bg-[#144946]"
            >
              {loading ? "Signing in..." : "Open Dashboard"}
            </button>
          </form>
          {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header & Integration Status */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E5E0D8] pb-6">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-[#9A7B3E] font-semibold">
            Hari Vastra Operations
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1F1F1D]">
            Orders & Fulfillment Dashboard
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border font-medium ${
              data.integrations.razorpayLive
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-amber-50 text-amber-800 border-amber-200"
            }`}
          >
            {data.integrations.razorpayLive ? (
              <CheckCircle2 className="w-3.5 h-3.5" />
            ) : (
              <ShieldAlert className="w-3.5 h-3.5" />
            )}
            Razorpay: {data.integrations.razorpayLive ? "Live" : "Sandbox Mode"}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border font-medium ${
              data.integrations.shiprocketLive
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-amber-50 text-amber-800 border-amber-200"
            }`}
          >
            {data.integrations.shiprocketLive ? (
              <CheckCircle2 className="w-3.5 h-3.5" />
            ) : (
              <ShieldAlert className="w-3.5 h-3.5" />
            )}
            Shiprocket: {data.integrations.shiprocketLive ? "Live" : "Sandbox Mode"}
          </span>
          <button
            type="button"
            onClick={() => loadDashboard(passkey)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#D8D1C6] hover:bg-[#F2EFEA]"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1E1E1C] text-white font-medium hover:bg-[#1B5E5A]"
          >
            <Package className="w-3.5 h-3.5" /> Manage Products & Stock
          </Link>
        </div>
      </div>

      {actionMsg && (
        <div className="p-3.5 rounded-xl bg-[#1B5E5A]/10 border border-[#1B5E5A]/20 text-xs text-[#1B5E5A] font-medium">
          {actionMsg}
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="p-4 rounded-xl bg-white border border-[#E5E0D8]">
          <p className="text-xs text-[#66635C]">Total Orders</p>
          <p className="font-serif text-3xl font-semibold text-[#1F1F1D] mt-1">
            {data.stats.totalOrders}
          </p>
        </div>
        <div className="p-4 rounded-xl bg-white border border-[#E5E0D8]">
          <p className="text-xs text-[#66635C]">Revenue</p>
          <p className="font-serif text-3xl font-semibold text-[#1B5E5A] mt-1">
            {formatINR(data.stats.totalRevenue)}
          </p>
        </div>
        <div className="p-4 rounded-xl bg-white border border-[#E5E0D8]">
          <p className="text-xs text-[#66635C]">Pending Dispatch</p>
          <p className="font-serif text-3xl font-semibold text-amber-700 mt-1">
            {data.stats.pendingShipment}
          </p>
        </div>
        <div className="p-4 rounded-xl bg-white border border-[#E5E0D8]">
          <p className="text-xs text-[#66635C]">Active Products</p>
          <p className="font-serif text-3xl font-semibold text-[#1F1F1D] mt-1">
            {data.stats.productsCount}
          </p>
        </div>
        <div className="p-4 rounded-xl bg-white border border-[#E5E0D8]">
          <p className="text-xs text-[#66635C]">Open Returns</p>
          <p className="font-serif text-3xl font-semibold text-[#1F1F1D] mt-1">
            {data.stats.openReturns}
          </p>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white border border-[#E5E0D8] rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#EFEAE2] flex items-center gap-2">
          <Package className="w-4 h-4 text-[#1B5E5A]" />
          <h2 className="font-serif text-2xl font-medium text-[#1F1F1D]">
            Order Queue
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#FAF9F7] border-b border-[#EFEAE2] text-[#66635C]">
              <tr>
                <th className="py-3 px-4 font-semibold">Order</th>
                <th className="py-3 px-4 font-semibold">Customer & City</th>
                <th className="py-3 px-4 font-semibold">Items</th>
                <th className="py-3 px-4 font-semibold">Payment</th>
                <th className="py-3 px-4 font-semibold">Shipment / AWB</th>
                <th className="py-3 px-4 font-semibold">Status & Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAE2]">
              {data.orders.map((order) => (
                <tr key={order.id} className="hover:bg-[#FAF9F7]/60">
                  <td className="py-4 px-4 align-top">
                    <p className="font-semibold text-[#1F1F1D]">{order.orderNumber}</p>
                    <p className="text-[11px] text-[#8C877B]">
                      {new Date(order.createdAt).toLocaleDateString("en-IN")}
                    </p>
                  </td>
                  <td className="py-4 px-4 align-top">
                    <p className="font-medium text-[#1F1F1D]">{order.customerName}</p>
                    <p className="text-[#66635C]">{order.phone}</p>
                    <p className="text-[#8C877B]">
                      {order.city}, {order.state} – {order.pincode}
                    </p>
                  </td>
                  <td className="py-4 px-4 align-top max-w-xs">
                    {order.items.map((item) => (
                      <p key={item.id} className="text-[#3B3935]">
                        {item.title} ({item.variantLabel}) × {item.quantity}
                      </p>
                    ))}
                  </td>
                  <td className="py-4 px-4 align-top">
                    <p className="font-semibold text-[#1F1F1D]">
                      {formatINR(order.total)}
                    </p>
                    <p className="text-[11px] text-[#66635C]">
                      {order.paymentMethod} • {order.paymentStatus}
                    </p>
                  </td>
                  <td className="py-4 px-4 align-top">
                    {order.shipment ? (
                      <div className="space-y-1">
                        <p className="font-medium text-[#1B5E5A]">
                          {order.shipment.awbCode}
                        </p>
                        <p className="text-[11px] text-[#66635C]">
                          {order.shipment.courierName}
                        </p>
                        <Link
                          href={`/track-order?order=${encodeURIComponent(order.orderNumber)}`}
                          className="inline-flex items-center gap-1 text-[11px] text-[#1B5E5A] hover:underline"
                        >
                          View Tracker <ExternalLink className="w-3 h-3" />
                        </Link>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleShip(order.id, order.orderNumber)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1B5E5A] text-white text-[11px] font-medium hover:bg-[#144946]"
                      >
                        <Truck className="w-3.5 h-3.5" /> Create Shipment
                      </button>
                    )}
                  </td>
                  <td className="py-4 px-4 align-top">
                    <select
                      value={order.orderStatus}
                      onChange={(e) =>
                        handleStatusUpdate(order.id, order.orderNumber, e.target.value)
                      }
                      className="border border-[#D8D1C6] rounded-lg px-2.5 py-1.5 text-xs bg-white outline-none focus:border-[#1B5E5A]"
                    >
                      <option value="PLACED">PLACED</option>
                      <option value="CONFIRMED">CONFIRMED</option>
                      <option value="PACKED">PACKED</option>
                      <option value="SHIPPED">SHIPPED</option>
                      <option value="OUT_FOR_DELIVERY">OUT FOR DELIVERY</option>
                      <option value="DELIVERED">DELIVERED</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Return Requests */}
      {data.returns.length > 0 && (
        <div className="bg-white border border-[#E5E0D8] rounded-2xl p-6">
          <h2 className="font-serif text-2xl font-medium text-[#1F1F1D] mb-4">
            Return & Exchange Requests
          </h2>
          <div className="divide-y divide-[#EFEAE2] text-xs">
            {data.returns.map((r) => (
              <div key={r.id} className="py-3 flex flex-wrap justify-between gap-2">
                <div>
                  <span className="font-semibold text-[#1F1F1D]">{r.orderNumber}</span>{" "}
                  • <span className="text-[#1B5E5A]">{r.reason}</span> ({r.phone})
                  <p className="text-[#66635C] mt-0.5">{r.details}</p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#F2EFEA] text-[#3B3935] h-fit font-medium">
                  {r.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
