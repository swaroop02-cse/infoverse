import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "bg-[#FCE8EC] text-[#9E0B22] dark:bg-[#3a161d] dark:text-[#f89aa8]",
        secondary: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
        success: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300",
        warning: "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300",
        danger: "bg-red-100 text-red-800 dark:bg-red-950/50 dark:text-red-300",
        purple: "bg-violet-100 text-violet-800 dark:bg-violet-950/50 dark:text-violet-300",
        outline: "border border-slate-300 text-slate-700 dark:border-slate-700 dark:text-slate-300",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

const STATUS_VARIANT_MAP: Record<string, BadgeProps["variant"]> = {
  ACTIVE: "success",
  ISSUED: "success",
  POLICY_ISSUED: "success",
  VERIFIED: "success",
  SUCCESSFUL: "success",
  SETTLED: "success",
  APPROVED: "success",
  COMPLETED: "success",
  RESOLVED: "success",
  LIVE_API: "success",
  SUBMITTED: "default",
  INITIATED: "default",
  PAYMENT_COMPLETED: "default",
  UNDER_REVIEW: "purple",
  DOCUMENT_VERIFICATION: "purple",
  INSURER_PROCESSING: "purple",
  FORWARDED_TO_INSURER: "purple",
  IN_PROGRESS: "purple",
  SANDBOX: "default",
  AWAITING_INSURER: "warning",
  AWAITING_PROVIDER: "warning",
  AWAITING_PAYMENT: "warning",
  VERIFICATION_PENDING: "warning",
  PAYMENT_PENDING: "warning",
  DOCUMENTS_PENDING: "warning",
  KYC_PENDING: "warning",
  DOCUMENTS_REQUIRED: "warning",
  ADDITIONAL_INFO_REQUIRED: "warning",
  WAITING_FOR_CUSTOMER: "warning",
  APPLICATION_PENDING: "warning",
  UPCOMING: "default",
  REMINDER_SENT: "warning",
  REQUESTED: "purple",
  PAYMENT_SUCCESSFUL: "default",
  DRAFT: "secondary",
  CLOSED: "secondary",
  MANUAL: "secondary",
  REJECTED: "danger",
  FAILED: "danger",
  EXPIRED: "danger",
  CANCELLED: "danger",
  DISABLED: "danger",
  REFUNDED: "warning",
  OPEN: "default",
};

export function StatusBadge({ status }: { status: string }) {
  const variant = STATUS_VARIANT_MAP[status] ?? "secondary";
  const label = status
    .toLowerCase()
    .split("_")
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(" ");

  return <Badge variant={variant}>{label}</Badge>;
}
