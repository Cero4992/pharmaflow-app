import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import { Card } from "./Card";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  trend,
  trendLabel,
  icon: Icon,
  accent = "brand",
}: {
  label: string;
  value: string;
  trend?: number;
  trendLabel?: string;
  icon?: LucideIcon;
  accent?: "brand" | "sky" | "rose" | "amber";
}) {
  const positive = (trend ?? 0) >= 0;
  const accentClasses: Record<string, string> = {
    brand: "bg-brand-50 text-brand-700",
    sky: "bg-sky-50 text-sky-700",
    rose: "bg-rose-50 text-rose-700",
    amber: "bg-amber-50 text-amber-700",
  };

  return (
    <Card className="p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-stone-500">{label}</span>
        {Icon && (
          <span className={cn("flex size-9 items-center justify-center rounded-xl", accentClasses[accent])}>
            <Icon className="size-4.5" strokeWidth={2} />
          </span>
        )}
      </div>
      <div className="flex items-end justify-between">
        <span className="text-3xl font-semibold tracking-tight text-stone-900">{value}</span>
        {trend !== undefined && (
          <span
            className={cn(
              "flex items-center gap-0.5 text-xs font-medium pb-1",
              positive ? "text-brand-600" : "text-rose-600"
            )}
          >
            {positive ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
            {Math.abs(trend)}% {trendLabel ?? "vs last week"}
          </span>
        )}
      </div>
    </Card>
  );
}
