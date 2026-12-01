import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function InfoverseLogo({
  className,
  showTagline = false,
  compact = false,
}: {
  className?: string;
  showTagline?: boolean;
  compact?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <svg
        width={compact ? 32 : 38}
        height={compact ? 32 : 38}
        viewBox="0 0 44 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="infoverseShieldGrad" x1="6" y1="4" x2="38" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1746A2" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
          <linearGradient id="infoverseInfinityGrad" x1="10" y1="22" x2="34" y2="22" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#C4B5FD" />
          </linearGradient>
        </defs>
        <path
          d="M22 3.5L38 9.8V21.2C38 30.8 31.1 38.4 22 41C12.9 38.4 6 30.8 6 21.2V9.8L22 3.5Z"
          fill="url(#infoverseShieldGrad)"
        />
        <path
          d="M22 6L35.4 11.4V21.1C35.4 29.2 29.6 35.7 22 38.1C14.4 35.7 8.6 29.2 8.6 21.1V11.4L22 6Z"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1.2"
        />
        <path
          d="M15.4 22C15.4 19.6 17.3 18 19.2 18C21.2 18 22.7 20.1 24.8 20.1C26.7 20.1 28.6 18.6 28.6 22C28.6 24.4 26.7 26 24.8 26C22.8 26 21.3 23.9 19.2 23.9C17.3 23.9 15.4 25.4 15.4 22Z"
          stroke="url(#infoverseInfinityGrad)"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M19.2 18C21.5 18 22.5 26 24.8 26M24.8 18C22.5 18 21.5 26 19.2 26"
          stroke="url(#infoverseInfinityGrad)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="text-lg font-bold tracking-tight text-[#101D3A] dark:text-white">
          INFO<span className="text-[#2563EB] dark:text-blue-400">VERSE</span>
        </span>
        {showTagline && (
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
            Your Protection, Your Future.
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
