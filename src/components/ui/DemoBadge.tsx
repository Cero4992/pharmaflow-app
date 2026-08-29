import { cn } from "@/lib/utils";

export function DemoBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-medium tracking-wide text-amber-700 uppercase",
        className
      )}
    >
      <span className="size-1.5 rounded-full bg-amber-500" />
      Demo mode · Simulated data
    </span>
  );
}
