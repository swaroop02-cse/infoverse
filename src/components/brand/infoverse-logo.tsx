import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function InfoverseLogo({
  className,
  showTagline = true,
  compact = false,
}: {
  className?: string;
  showTagline?: boolean;
  compact?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <span
        className={cn(
          "inline-flex items-center justify-center rounded-xl bg-[#9E0B22] text-white shadow-xs shrink-0",
          compact ? "h-8 w-8" : "h-9 w-9"
        )}
        aria-hidden="true"
      >
        <svg
          width={compact ? 18 : 20}
          height={compact ? 18 : 20}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M12 2.5L19.5 5.5V11.5C19.5 16.4 16.3 20.4 12 21.8C7.7 20.4 4.5 16.4 4.5 11.5V5.5L12 2.5Z"
            stroke="white"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path
            d="M9 12.2L11 14.2L15.2 9.8"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-base font-extrabold tracking-tight text-[#1D1313] dark:text-white">
          INFOVERSE
        </span>
        {showTagline && (
          <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#6C5F5F] dark:text-stone-400 mt-1">
            PROTECTION, SIMPLIFIED
          </span>
        )}
      </span>
    </span>
  );
}

export function DemoDataBadge({
  label = "DEMO DATA – NOT AN ACTUAL INSURANCE OFFER",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-amber-300/80 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-amber-800 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-300",
        className
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true" />
      {label}
    </span>
  );
}

export function SafeImage({
  src,
  alt,
  fallbackSrc = "/images/categories/additional.svg",
  className,
}: {
  src: string;
  alt: string;
  fallbackSrc?: string;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src || fallbackSrc}
      alt={alt}
      className={className}
      loading="lazy"
    />
  );
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  actions,
  centered = false,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  centered?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 mb-8",
        centered ? "items-center text-center max-w-3xl mx-auto" : "md:flex-row md:items-end md:justify-between"
      )}
    >
      <div className="space-y-2 max-w-2xl">
        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-blue-400">
            {eyebrow}
          </p>
        )}
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#101D3A] dark:text-white">
          {title}
        </h2>
        {description && (
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="shrink-0">{actions}</div>}
    </div>
  );
}
