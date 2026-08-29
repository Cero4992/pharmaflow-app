"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn, toLocalIso } from "@/lib/utils";

const WEEKDAYS = ["M", "T", "O", "T", "F", "L", "S"];

const isoOf = toLocalIso;

export function MiniCalendar({
  markedDates,
  selectedIso,
  onSelect,
}: {
  markedDates: Set<string>;
  selectedIso: string;
  onSelect: (iso: string) => void;
}) {
  const today = useMemo(() => new Date(), []);
  const [cursor, setCursor] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));

  const weeks = useMemo(() => {
    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const firstDay = new Date(year, month, 1);
    // Monday-first offset
    const startOffset = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: (Date | null)[] = Array(startOffset).fill(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
    while (cells.length % 7 !== 0) cells.push(null);

    const result: (Date | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) result.push(cells.slice(i, i + 7));
    return result;
  }, [cursor]);

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-semibold text-stone-800">
          {cursor.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
        </span>
        <div className="flex gap-1">
          <button
            onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
            className="flex size-6 items-center justify-center rounded-md text-stone-400 hover:bg-surface-muted hover:text-stone-700 cursor-pointer"
          >
            <ChevronLeft className="size-3.5" />
          </button>
          <button
            onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
            className="flex size-6 items-center justify-center rounded-md text-stone-400 hover:bg-surface-muted hover:text-stone-700 cursor-pointer"
          >
            <ChevronRight className="size-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-1">
        {WEEKDAYS.map((d, i) => (
          <div key={i} className="text-center text-[11px] font-medium text-stone-400">
            {d}
          </div>
        ))}
      </div>

      <div className="space-y-1">
        {weeks.map((week, wi) => (
          <div key={wi} className="grid grid-cols-7 gap-1">
            {week.map((date, di) => {
              if (!date) return <div key={di} />;
              const iso = isoOf(date);
              const isToday = iso === isoOf(today);
              const isSelected = iso === selectedIso;
              const hasBookings = markedDates.has(iso);
              return (
                <button
                  key={di}
                  onClick={() => onSelect(iso)}
                  className={cn(
                    "relative aspect-square rounded-lg text-xs font-medium transition-colors cursor-pointer",
                    isSelected
                      ? "bg-brand-700 text-white"
                      : isToday
                      ? "bg-brand-50 text-brand-800"
                      : "text-stone-600 hover:bg-surface-muted"
                  )}
                >
                  {date.getDate()}
                  {hasBookings && (
                    <span
                      className={cn(
                        "absolute bottom-1 left-1/2 -translate-x-1/2 size-1 rounded-full",
                        isSelected ? "bg-white" : "bg-brand-500"
                      )}
                    />
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
