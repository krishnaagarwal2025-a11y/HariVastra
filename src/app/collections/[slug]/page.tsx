import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { parseImages } from "@/lib/config";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export default async function CollectionPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ sort?: string; stock?: string }>;
}) {
  const { slug } = await params;
  const { sort = "featured", stock } = await searchParams;

  const allCollections = await prisma.collection.findMany({
    where: { featured: true },
    orderBy: { sortOrder: "asc" },
  });

  const isAll = slug === "all";
  const currentCollection = isAll
    ? null
    : allCollections.find((c) => c.slug === slug);

  if (!isAll && !currentCollection) {
    notFound();
  }

  const products = await prisma.product.findMany({
    where: isAll ? {} : { collection: { slug } },
    include: {
      collection: { select: { name: true } },
      variants: { orderBy: { price: "asc" } },
    },
  });

  let mapped = products.map((p) => {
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
      createdAt: p.createdAt,
      isBestSeller: p.isBestSeller,
    };
  });

  if (stock === "in") {
    mapped = mapped.filter((p) => p.inStock);
  }

  switch (sort) {
    case "price-asc":
      mapped.sort((a, b) => a.minPrice - b.minPrice);
      break;
    case "price-desc":
      mapped.sort((a, b) => b.minPrice - a.minPrice);
      break;
    case "newest":
      mapped.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      break;
    default:
      mapped.sort((a, b) => Number(b.isBestSeller) - Number(a.isBestSeller));
      break;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="mb-8 border-b border-[#E5E0D8] pb-6">
        <p className="text-xs uppercase tracking-[0.18em] text-[#9A7B3E] font-semibold mb-1">
          Hari Vastra Collection
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-medium text-[#1F1F1D]">
          {isAll ? "All Products" : currentCollection!.name}
        </h1>
        {currentCollection?.description && (
          <p className="text-sm text-[#66635C] mt-2 max-w-2xl">
            {currentCollection.description}
          </p>
        )}
      </div>

      {/* Category Chips + Sort Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <Link
            href="/collections/all"
            className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              isAll
                ? "bg-[#1E1E1C] text-white border-[#1E1E1C]"
                : "bg-white text-[#3B3935] border-[#DFD9CE] hover:border-[#1B5E5A]"
            }`}
          >
            All
          </Link>
          {allCollections.map((c) => (
            <Link
              key={c.id}
              href={`/collections/${c.slug}`}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                slug === c.slug
                  ? "bg-[#1E1E1C] text-white border-[#1E1E1C]"
                  : "bg-white text-[#3B3935] border-[#DFD9CE] hover:border-[#1B5E5A]"
              }`}
            >
              {c.name}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3 text-xs shrink-0">
          <span className="text-[#66635C]">{mapped.length} items</span>
          <div className="flex items-center gap-1.5 border border-[#DFD9CE] rounded-full bg-white px-3 py-1.5">
            <span className="text-[#66635C]">Sort:</span>
            <Link
              href={`?sort=featured`}
              className={sort === "featured" ? "font-semibold text-[#1B5E5A]" : "text-[#3B3935]"}
            >
              Featured
            </Link>
            <span className="text-[#DFD9CE]">|</span>
            <Link
              href={`?sort=price-asc`}
              className={sort === "price-asc" ? "font-semibold text-[#1B5E5A]" : "text-[#3B3935]"}
            >
              Price ↑
            </Link>
            <span className="text-[#DFD9CE]">|</span>
            <Link
              href={`?sort=price-desc`}
              className={sort === "price-desc" ? "font-semibold text-[#1B5E5A]" : "text-[#3B3935]"}
            >
              Price ↓
            </Link>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {mapped.length === 0 ? (
        <div className="py-16 px-6 text-center bg-white rounded-xl border border-[#E5E0D8]">
          {slug === "radharani-poshak" ? (
            <>
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#FAF9F7] text-[#0A1633] text-[11px] font-semibold uppercase tracking-[0.16em] border border-[#9A7B3E]/40 mb-4">
                Coming Soon
              </span>
              <p className="font-serif text-3xl text-[#1F1F1D] mb-2">
                Radharani Poshaks Are Launching Soon
              </p>
              <p className="text-sm text-[#66635C] max-w-md mx-auto mb-6">
                We are carefully curating handcrafted silk lehenga-choli sets and chunris for Radharani. Subscribe in the footer to be notified first!
              </p>
            </>
          ) : (
            <p className="font-serif text-2xl text-[#1F1F1D] mb-2">
              No products found in this collection yet
            </p>
          )}
          <Link
            href="/collections/laddoo-gopal-poshak"
            className="text-sm font-medium text-[#1B5E5A] hover:underline"
          >
            Explore Laddoo Gopal Poshaks
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
          {mapped.map((p) => (
            <ProductCard
              key={p.id}
              id={p.id}
              title={p.title}
              slug={p.slug}
              imageUrl={p.imageUrl}
              badge={p.badge}
              minPrice={p.minPrice}
              compareAtPrice={p.compareAtPrice}
              collectionName={p.collectionName}
              inStock={p.inStock}
            />
          ))}
        </div>
      )}
    </div>
  );
}
