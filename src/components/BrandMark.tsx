"use client";

export function BrandMark({
  size = 38,
  inverted = false,
}: {
  size?: number;
  inverted?: boolean;
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full border font-bold tracking-tight transition-transform ${
        inverted
          ? "border-[#cde0d8]/30 bg-[#273330] text-[#cde0d8]"
          : "border-[#1d2624]/15 bg-[#1d2624] text-[#cde0d8]"
      }`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        width={Math.round(size * 0.54)}
        height={Math.round(size * 0.54)}
        viewBox="0 0 24 24"
        fill="none"
      >
        <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.5" opacity="0.45" />
        <path
          d="M15.5 8.5A5 5 0 1 0 15.5 15.5"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <circle cx="16" cy="12" r="1.6" fill="#e6c47a" />
      </svg>
    </span>
  );
}
