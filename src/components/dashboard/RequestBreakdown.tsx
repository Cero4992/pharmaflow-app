"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";
import type { RequestCategoryStat } from "@/lib/types";
import { CategoryDrilldownModal } from "./CategoryDrilldownModal";

export function RequestBreakdown({ data }: { data: RequestCategoryStat[] }) {
  const [selected, setSelected] = useState<RequestCategoryStat | null>(null);

  return (
    <div className="space-y-1">
      {data.map((row) => (
        <button
          key={row.key}
          onClick={() => setSelected(row)}
          className="group flex w-full flex-col gap-1.5 rounded-lg px-2 py-2 -mx-2 text-left transition-colors hover:bg-surface-muted cursor-pointer"
        >
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-1 font-medium text-stone-700">
              {row.label}
              <ChevronRight className="size-3.5 text-stone-300 transition-transform group-hover:translate-x-0.5 group-hover:text-stone-400" />
            </span>
            <span className="text-stone-500">{row.value}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-surface-sunken overflow-hidden">
            <div
              className="h-full rounded-full bg-brand-600 transition-all duration-700 ease-out"
              style={{ width: `${row.value}%` }}
            />
          </div>
        </button>
      ))}

      {selected && <CategoryDrilldownModal stat={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
