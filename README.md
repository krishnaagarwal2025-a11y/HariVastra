# Hari Vastra (`harivastra.in`)

Full-stack e-commerce website for **Hari Vastra** — handcrafted Laddoo Gopal poshaks, Radharani dresses, deity jewellery, and carved wooden temple essentials.

## Features

- **Storefront:** Responsive boutique UI with rotating announcement bar, live predictive search, collections filtering & sorting, size selector pills, and Laddoo Gopal Size Chart modal.
- **Cart & Guest Checkout:** Slide-out cart drawer with free-shipping progress bar (`₹500+`), Indian address validation, promo codes (`HARI10`, `SEVA50`), and server-side price recalculation.
- **Payments (Razorpay + COD):** Razorpay Orders API wrapper with HMAC-SHA256 signature verification and async webhook handler (`/api/webhooks/razorpay`). Includes a built-in Sandbox mode when keys are left blank.
- **Shipping & Live Order Tracking (Shiprocket):** PIN code delivery check, shipment/AWB creation, webhook receiver (`/api/webhooks/shipping`), and dedicated **`/track-order`** page (demo order: `HV-1001`).
- **Admin Dashboard (`/admin`):** Order queue, KPI overview, one-click shipment/AWB creation, status progression, and return request tracking.
- **KYC-Ready Policy Pages:** Shipping, Refund, Privacy, Terms, and Contact pages under `/policies/[slug]`, plus a `/returns` request form.

## Tech Stack

- **Framework:** Next.js 16 (App Router) + TypeScript + Tailwind CSS
- **Database:** Prisma ORM + SQLite (local dev) — recommended to switch to **Cloudflare D1** or **PostgreSQL (Neon/Supabase)** for production hosting.
- **Payments:** Razorpay + COD (₹0 monthly fixed fee)
- **Shipping:** Shiprocket aggregator (₹0 monthly fixed fee)

## Local Setup

```bash
npm install
cp .env.example .env
npx prisma db push
npx tsx prisma/seed.ts
npm run dev
```

Open `http://localhost:3000`.
- Demo order to track: **`HV-1001`** at `/track-order`
- Default local admin passkey: `harivastra2026` (change `ADMIN_PASSKEY` in production)

## Environment Variables

See `.env.example` for all supported variables (database URL, admin passkey, Razorpay credentials, and Shiprocket credentials).

> **Note:** Leaving Razorpay and Shiprocket keys blank runs the app cleanly in built-in **Sandbox Mode** so every flow can be tested without live accounts.
