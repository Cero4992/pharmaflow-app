import { CalendarCheck, CheckCircle2, Package, TriangleAlert } from "lucide-react";
import type { ActivityItem, ActivityType } from "@/lib/types";
import { cn } from "@/lib/utils";

const CONFIG: Record<ActivityType, { icon: typeof CheckCircle2; classes: string }> = {
  resolved: { icon: CheckCircle2, classes: "bg-brand-50 text-brand-600" },
  booking: { icon: CalendarCheck, classes: "bg-sky-50 text-sky-600" },
  escalation: { icon: TriangleAlert, classes: "bg-rose-50 text-rose-600" },
  inventory: { icon: Package, classes: "bg-amber-50 text-amber-600" },
};

export function ActivityFeed({ items }: { items: ActivityItem[] }) {
  if (items.length === 0) {
    return <p className="text-sm text-stone-400 py-6 text-center">No activity yet — try the customer AI demo.</p>;
  }

  return (
    <ul className="space-y-1">
      {items.map((item, i) => {
        const { icon: Icon, classes } = CONFIG[item.type];
        return (
          <li
            key={item.id}
            className={cn(
              "flex items-start gap-3.5 py-3",
              i !== items.length - 1 && "border-b border-border-subtle",
              i === 0 && "animate-fade-in"
            )}
          >
            <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg", classes)}>
              <Icon className="size-4" strokeWidth={2} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-stone-800">{item.title}</p>
              <p className="text-sm text-stone-500 truncate">{item.detail}</p>
            </div>
            <span className="shrink-0 text-xs text-stone-400 tabular-nums pt-0.5">{item.time}</span>
          </li>
        );
      })}
    </ul>
  );
}
