import Image from "next/image";
import Link from "next/link";

export function BrandLogo({ inverted = false }: { inverted?: boolean }) {
  if (inverted) {
    return (
      <Link
        href="/"
        className="inline-flex items-center gap-3 group select-none"
        aria-label="Hari Vastra Home"
      >
        <div className="relative w-12 h-12 shrink-0 rounded-full bg-white/95 p-1 shadow-sm transition-transform duration-300 group-hover:scale-105">
          <Image
            src="/images/logo-emblem.svg"
            alt="Hari Vastra Emblem"
            fill
            sizes="48px"
            className="object-contain p-0.5"
          />
        </div>
        <div className="flex flex-col leading-none">
          <span className="font-serif text-2xl font-semibold tracking-wide text-[#FAF9F7]">
            Hari Vastra
          </span>
          <span className="text-[9px] uppercase tracking-[0.22em] mt-0.5 text-[#D7BE82]">
            harivastra.in
          </span>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href="/"
      className="inline-flex items-center group select-none"
      aria-label="Hari Vastra Home"
    >
      <Image
        src="/images/logo-full.svg"
        alt="Hari Vastra"
        width={190}
        height={60}
        priority
        className="h-11 sm:h-13 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.02]"
      />
    </Link>
  );
}
