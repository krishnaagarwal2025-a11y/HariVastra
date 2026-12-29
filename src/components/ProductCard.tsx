import Image from "next/image";
import Link from "next/link";
import { formatINR } from "@/lib/config";

export interface ProductCardProps {
  id: string;
  title: string;
  slug: string;
  imageUrl: string;
  badge?: string | null;
  minPrice: number;
  compareAtPrice?: number | null;
  collectionName?: string;
  inStock?: boolean;
}

export function ProductCard({
  title,
  slug,
  imageUrl,
  badge,
  minPrice,
  compareAtPrice,
  collectionName,
  inStock = true,
}: ProductCardProps) {
  const discountPct =
    compareAtPrice && compareAtPrice > minPrice
      ? Math.round(((compareAtPrice - minPrice) / compareAtPrice) * 100)
      : 0;

  return (
    <Link
      href={`/products/${slug}`}
      className="group flex flex-col bg-transparent"
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#F2EFEA] border border-[#EAE5DC]">
        <Image
          src={imageUrl}
          alt={title}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          {!inStock ? (
            <span className="px-2.5 py-1 rounded-full bg-[#1E1E1C] text-white text-[10px] uppercase tracking-wider font-medium">
              Sold Out
            </span>
          ) : (
            badge && (
              <span className="px-2.5 py-1 rounded-full bg-[#FAF9F7]/95 text-[#1B5E5A] border border-[#E5E0D8] text-[10px] uppercase tracking-wider font-semibold">
                {badge}
              </span>
            )
          )}
          {inStock && discountPct > 0 && (
            <span className="px-2 py-1 rounded-full bg-[#9A7B3E] text-white text-[10px] font-semibold">
              -{discountPct}%
            </span>
          )}
        </div>
      </div>

      <div className="pt-3 flex flex-col gap-1">
        {collectionName && (
          <p className="text-[11px] uppercase tracking-wider text-[#8C877B]">
            {collectionName}
          </p>
        )}
        <h3 className="font-sans text-sm font-medium text-[#1F1F1D] group-hover:text-[#1B5E5A] transition-colors line-clamp-2 leading-snug">
          {title}
        </h3>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-sm font-semibold text-[#1F1F1D]">
            {formatINR(minPrice)}
          </span>
          {compareAtPrice && compareAtPrice > minPrice && (
            <span className="text-xs text-[#8C877B] line-through">
              {formatINR(compareAtPrice)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
