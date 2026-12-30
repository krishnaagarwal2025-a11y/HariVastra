import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { parseImages } from "@/lib/config";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [collections, featuredProducts, jewelleryProducts, woodenProducts] =
    await Promise.all([
      prisma.collection.findMany({
        where: { featured: true },
        orderBy: { sortOrder: "asc" },
        take: 6,
      }),
      prisma.product.findMany({
        where: { isFeatured: true },
        include: {
          collection: { select: { name: true } },
          variants: { orderBy: { price: "asc" } },
        },
        orderBy: { createdAt: "asc" },
        take: 4,
      }),
      prisma.product.findMany({
        where: { collection: { slug: "deity-jewellery" } },
        include: {
          collection: { select: { name: true } },
          variants: { orderBy: { price: "asc" } },
        },
        take: 4,
      }),
      prisma.product.findMany({
        where: {
          collection: { slug: { in: ["wooden-collection", "pillow-mattress-set"] } },
        },
        include: {
          collection: { select: { name: true } },
          variants: { orderBy: { price: "asc" } },
        },
        take: 4,
      }),
    ]);

  const mapCard = (p: (typeof featuredProducts)[number]) => {
    const firstVar = p.variants[0];
    const totalStock = p.variants.reduce((sum, v) => sum + v.stock, 0);
    return {
      id: p.id,
      title: p.title,
      slug: p.slug,
      imageUrl: parseImages(p.images)[0],
      badge: p.badge,
      minPrice: firstVar?.price ?? 0,
      compareAtPrice: firstVar?.compareAtPrice,
      collectionName: p.collection.name,
      inStock: totalStock > 0,
    };
  };

  return (
    <div className="flex flex-col">
      {/* Hero Banner */}
      <section className="relative bg-[#F2EFEA] border-b border-[#E5E0D8]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-5 px-6 sm:px-10 py-14 lg:py-24 order-2 lg:order-1">
            <span className="inline-block text-[11px] uppercase tracking-[0.22em] text-[#9A7B3E] font-semibold mb-4">
              Sacred Craftsmanship • Made in India
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[56px] leading-[1.08] font-medium text-[#1F1F1D] mb-5">
              Graceful Attire for Your Divine Seva
            </h1>
            <p className="text-sm sm:text-base text-[#5C5951] leading-relaxed mb-8 max-w-md">
              Discover handcrafted Laddoo Gopal poshaks, blush silk Radharani dresses, kundan shringar jewellery, and carved wooden jhoolas—delivered safely across India.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/collections/all"
                className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#1E1E1C] text-white text-sm font-medium hover:bg-[#1B5E5A] transition-colors"
              >
                Shop Collections
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/track-order"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#1F1F1D]/25 text-[#1F1F1D] text-sm font-medium hover:bg-white transition-colors"
              >
                Track an Order
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 relative h-[340px] sm:h-[440px] lg:h-[560px] w-full order-1 lg:order-2 overflow-hidden">
            <Link href="/products/woolen-multicolor-laddoo-gopal-poshak-0794" className="block relative w-full h-full">
              <Image
                src="/api/media/products/1798641592922-bd03de46.jpg"
                alt="Handcrafted Multicolor Crochet Woolen Laddoo Gopal Poshak"
                fill
                priority
                className="object-cover"
              />
            </Link>
          </div>
        </div>
      </section>

      {/* Trust Strip */}
      <section className="bg-white border-b border-[#E5E0D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-center gap-3">
            <Truck className="w-5 h-5 text-[#1B5E5A] shrink-0" />
            <div>
              <p className="text-xs font-semibold text-[#1F1F1D]">
                Free Prepaid Shipping
              </p>
              <p className="text-[11px] text-[#66635C]">On orders above ₹500</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-[#1B5E5A] shrink-0" />
            <div>
              <p className="text-xs font-semibold text-[#1F1F1D]">
                UPI, Cards & COD
              </p>
              <p className="text-[11px] text-[#66635C]">
                Razorpay secured checkout
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#1B5E5A] shrink-0" />
            <div>
              <p className="text-xs font-semibold text-[#1F1F1D]">
                Live Order Tracking
              </p>
              <p className="text-[11px] text-[#66635C]">
                Dispatch in 24–48 hours
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <RotateCcw className="w-5 h-5 text-[#1B5E5A] shrink-0" />
            <div>
              <p className="text-xs font-semibold text-[#1F1F1D]">
                48-Hr Support
              </p>
              <p className="text-[11px] text-[#66635C]">
                Damaged or wrong item help
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Browse Latest Collections */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-xl mx-auto mb-10">
          <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#1F1F1D]">
            Browse Our Collections
          </h2>
          <p className="text-sm text-[#66635C] mt-2">
            Thoughtfully curated attire, jewellery, and temple essentials for daily worship and festivals.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
          {collections.map((col) => (
            <Link
              key={col.id}
              href={`/collections/${col.slug}`}
              className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-[#F2EFEA] border border-[#E5E0D8]"
            >
              <Image
                src={col.imageUrl}
                alt={col.name}
                fill
                sizes="(max-width: 768px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white">
                <h3 className="font-serif text-xl sm:text-2xl font-medium leading-tight">
                  {col.name}
                </h3>
                <ArrowRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Poshaks */}
      <section className="bg-white border-y border-[#E5E0D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#9A7B3E] font-semibold">
                Curated Favorites
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#1F1F1D] mt-1">
                Signature Poshaks
              </h2>
            </div>
            <Link
              href="/collections/all"
              className="text-sm font-medium text-[#1B5E5A] hover:underline inline-flex items-center gap-1"
            >
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {featuredProducts.map((p) => (
              <ProductCard key={p.id} {...mapCard(p)} />
            ))}
          </div>
        </div>
      </section>

      {/* Jewellery & Wooden Highlights */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 space-y-16">
        {jewelleryProducts.length > 0 && (
          <div>
            <div className="flex items-end justify-between mb-8">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#9A7B3E] font-semibold">
                  Complete the Shringar
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#1F1F1D] mt-1">
                  Deity Jewellery
                </h2>
              </div>
              <Link
                href="/collections/deity-jewellery"
                className="text-sm font-medium text-[#1B5E5A] hover:underline inline-flex items-center gap-1"
              >
                View all <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {jewelleryProducts.map((p) => (
                <ProductCard key={p.id} {...mapCard(p)} />
              ))}
            </div>
          </div>
        )}

        {woodenProducts.length > 0 && (
          <div>
            <div className="flex items-end justify-between mb-8">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#9A7B3E] font-semibold">
                  Mandir Comfort
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#1F1F1D] mt-1">
                  Wooden Jhoola, Sinhasan & Beds
                </h2>
              </div>
              <Link
                href="/collections/wooden-collection"
                className="text-sm font-medium text-[#1B5E5A] hover:underline inline-flex items-center gap-1"
              >
                View all <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {woodenProducts.map((p) => (
                <ProductCard key={p.id} {...mapCard(p)} />
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Order Tracking Callout */}
      <section className="bg-[#F2EFEA] border-t border-[#E5E0D8]">
        <div className="max-w-5xl mx-auto px-6 py-14 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#1B5E5A] font-semibold mb-1">
              Transparent Delivery
            </p>
            <h2 className="font-serif text-3xl font-medium text-[#1F1F1D]">
              Already placed an order? Track it live.
            </h2>
            <p className="text-sm text-[#66635C] mt-1">
              Enter your Order ID (try demo <code className="px-1.5 py-0.5 rounded bg-white border border-[#E5E0D8] text-[#1B5E5A] font-semibold">HV-1001</code>) to view real-time courier updates.
            </p>
          </div>
          <Link
            href="/track-order?order=HV-1001"
            className="shrink-0 inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#1B5E5A] text-white text-sm font-medium hover:bg-[#144946] transition-colors"
          >
            Track Order Live
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
