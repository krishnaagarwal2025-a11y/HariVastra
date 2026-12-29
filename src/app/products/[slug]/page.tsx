import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { parseImages } from "@/lib/config";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      collection: true,
      variants: { orderBy: { sortOrder: "asc" } },
      reviews: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!product) {
    notFound();
  }

  const related = await prisma.product.findMany({
    where: {
      collectionId: product.collectionId,
      NOT: { id: product.id },
    },
    include: {
      collection: { select: { name: true } },
      variants: { orderBy: { price: "asc" } },
    },
    take: 4,
  });

  return (
    <>
      <ProductDetailClient
        id={product.id}
        title={product.title}
        slug={product.slug}
        description={product.description}
        material={product.material}
        careNote={product.careNote}
        dispatchNote={product.dispatchNote}
        collectionName={product.collection.name}
        images={parseImages(product.images)}
        variants={product.variants.map((v) => ({
          id: v.id,
          label: v.label,
          price: v.price,
          compareAtPrice: v.compareAtPrice,
          stock: v.stock,
          sku: v.sku,
        }))}
        initialReviews={product.reviews.map((r) => ({
          id: r.id,
          authorName: r.authorName,
          rating: r.rating,
          comment: r.comment,
          verified: r.verified,
          createdAt: r.createdAt.toISOString(),
        }))}
      />

      {related.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 pt-8 border-t border-[#E5E0D8]">
          <h2 className="font-serif text-3xl font-medium text-[#1F1F1D] mb-6">
            You May Also Like
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((p) => (
              <ProductCard
                key={p.id}
                id={p.id}
                title={p.title}
                slug={p.slug}
                imageUrl={parseImages(p.images)[0]}
                badge={p.badge}
                minPrice={p.variants[0]?.price ?? 0}
                compareAtPrice={p.variants[0]?.compareAtPrice}
                collectionName={p.collection.name}
                inStock={p.variants.some((v) => v.stock > 0)}
              />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
