"use client";

import { useMemo, useState } from "react";
import { Package, Search, Sparkles } from "lucide-react";
import { usePharmaFlowStore } from "@/lib/store";
import { SectionCard } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

function stockVariant(stock: number) {
  if (stock === 0) return "danger" as const;
  if (stock < 10) return "amber" as const;
  return "success" as const;
}

function stockLabel(stock: number) {
  if (stock === 0) return "Out of stock";
  if (stock < 10) return "Low stock";
  return "In stock";
}

export default function InventoryPage() {
  const inventory = usePharmaFlowStore((s) => s.inventory);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return inventory;
    return inventory.filter(
      (p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.aliases.some((a) => a.includes(q))
    );
  }, [inventory, query]);

  return (
    <div className="mx-auto max-w-6xl px-8 py-8 space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-stone-900">Inventory</h1>
          <p className="text-sm text-stone-500 mt-1.5">
            Simulated stock data the AI assistant can query live during customer conversations.
          </p>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-stone-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search products…"
          maxLength={100}
          className="w-full rounded-xl border border-border-subtle bg-surface pl-10 pr-4 py-2.5 text-sm text-stone-800 outline-none placeholder:text-stone-400 focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
        />
      </div>

      <SectionCard title="Products" subtitle={`${filtered.length} of ${inventory.length} products`}>
        <div className="overflow-x-auto -mx-6">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border-subtle text-left text-xs font-medium text-stone-400">
                <th className="px-6 py-2.5 font-medium">Product</th>
                <th className="px-3 py-2.5 font-medium">Category</th>
                <th className="px-3 py-2.5 font-medium">Stock</th>
                <th className="px-3 py-2.5 font-medium">AI queries today</th>
                <th className="px-6 py-2.5 font-medium text-right">Last updated</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="border-b border-border-subtle last:border-0 hover:bg-surface-muted/60 transition-colors">
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-surface-sunken text-stone-500">
                        <Package className="size-4" />
                      </span>
                      <span className="font-medium text-stone-900">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-3 py-3.5 text-stone-500">{p.category}</td>
                  <td className="px-3 py-3.5">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-stone-800 tabular-nums">{p.stock}</span>
                      <Badge variant={stockVariant(p.stock)}>{stockLabel(p.stock)}</Badge>
                    </div>
                  </td>
                  <td className="px-3 py-3.5">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 text-stone-600 tabular-nums",
                        p.aiQueriesToday > 0 && "font-medium"
                      )}
                    >
                      {p.aiQueriesToday > 0 && <Sparkles className="size-3 text-brand-500" />}
                      {p.aiQueriesToday}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-right text-xs text-stone-400">{p.lastUpdated}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-sm text-stone-400">
                    No products match “{query}”.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}
