import { cn } from "@/lib/utils";

type BadgeVariant = "success" | "info" | "danger" | "neutral" | "amber";

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  success: "bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-200",
  info: "bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200",
  danger: "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200",
  neutral: "bg-surface-sunken text-stone-600 ring-1 ring-inset ring-border-subtle",
  amber: "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200",
};

export function Badge({
  children,
  variant = "neutral",
  className,
  dot,
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
  dot?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap",
        VARIANT_CLASSES[variant],
        className
      )}
    >
      {dot && (
        <span
          className={cn(
            "size-1.5 rounded-full",
            variant === "success" && "bg-brand-600",
            variant === "info" && "bg-sky-600",
            variant === "danger" && "bg-rose-600 animate-pulse-soft",
            variant === "neutral" && "bg-stone-400",
            variant === "amber" && "bg-amber-600"
          )}
        />
      )}
      {children}
    </span>
  );
}

export function statusVariant(status: "resolved" | "ai-handling" | "pharmacist-needed"): BadgeVariant {
  if (status === "resolved") return "success";
  if (status === "ai-handling") return "info";
  return "danger";
}

export function statusLabel(status: "resolved" | "ai-handling" | "pharmacist-needed"): string {
  if (status === "resolved") return "Resolved";
  if (status === "ai-handling") return "AI handling";
  return "Requires pharmacist";
}

export function bookingStatusVariant(status: "confirmed" | "cancelled" | "rescheduled"): BadgeVariant {
  if (status === "confirmed") return "success";
  if (status === "cancelled") return "danger";
  return "amber";
}
