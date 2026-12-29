import Link from "next/link";

export function BrandLogo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2.5 group select-none"
      aria-label="Hari Vastra Home"
    >
      {/* Minimal Peacock Feather Emblem inspired by devotional luxury */}
      <svg
        width="28"
        height="32"
        viewBox="0 0 36 42"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-transform duration-300 group-hover:scale-105"
      >
        <path
          d="M18 4C10 9 5 18 7 27C8.5 33.5 13 37 18 39C23 37 27.5 33.5 29 27C31 18 26 9 18 4Z"
          fill={inverted ? "#2B7A74" : "#1B5E5A"}
          fillOpacity="0.18"
          stroke={inverted ? "#D7BE82" : "#1B5E5A"}
          strokeWidth="1.5"
        />
        <path
          d="M18 9C13 13 10.5 19.5 11.8 25.5C12.8 29.8 15.2 32.5 18 34C20.8 32.5 23.2 29.8 24.2 25.5C25.5 19.5 23 13 18 9Z"
          fill={inverted ? "#1B5E5A" : "#1B5E5A"}
          fillOpacity="0.9"
        />
        <ellipse
          cx="18"
          cy="21"
          rx="4.2"
          ry="5.5"
          fill={inverted ? "#D7BE82" : "#9A7B3E"}
        />
        <circle cx="18" cy="21" r="2.2" fill={inverted ? "#1E1E1C" : "#163B40"} />
        <path
          d="M18 34V40"
          stroke={inverted ? "#D7BE82" : "#9A7B3E"}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
      <div className="flex flex-col leading-none">
        <span
          className={`font-serif text-2xl font-semibold tracking-wide ${
            inverted ? "text-[#FAF9F7]" : "text-[#1F1F1D]"
          }`}
        >
          Hari Vastra
        </span>
        <span
          className={`text-[9px] uppercase tracking-[0.22em] mt-0.5 ${
            inverted ? "text-[#D7BE82]" : "text-[#9A7B3E]"
          }`}
        >
          harivastra.in
        </span>
      </div>
    </Link>
  );
}
