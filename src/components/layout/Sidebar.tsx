"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  CalendarCheck,
  LayoutGrid,
  MessagesSquare,
  Package,
  RotateCcw,
  Settings,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { usePharmaFlowStore } from "@/lib/store";
import { DemoBadge } from "../ui/DemoBadge";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutGrid },
  { href: "/dashboard/conversations", label: "Conversations", icon: MessagesSquare },
  { href: "/dashboard/bookings", label: "Bookings", icon: CalendarCheck },
  { href: "/dashboard/inventory", label: "Inventory", icon: Package },
  { href: "/dashboard/knowledge-base", label: "Knowledge Base", icon: BookOpen },
  { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function Sidebar({ open = false, onClose }: { open?: boolean; onClose?: () => void }) {
  const pathname = usePathname();
  const resetDemo = usePharmaFlowStore((s) => s.resetDemo);
  const addToast = usePharmaFlowStore((s) => s.addToast);

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-40 flex h-screen w-64 shrink-0 flex-col border-r border-border-subtle bg-surface transition-transform duration-200 ease-out",
        "lg:static lg:translate-x-0",
        open ? "translate-x-0" : "-translate-x-full"
      )}
    >
      <div className="px-6 pt-7 pb-5">
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-brand-700 text-white">
            <span className="text-sm font-bold">P</span>
          </div>
          <span className="text-[17px] font-semibold tracking-tight text-stone-900">PharmaFlow</span>
        </div>
      </div>

      <div className="px-4 mb-4">
        <Link
          href="/chat"
          onClick={onClose}
          className="group flex items-center gap-2.5 rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-3 text-sm font-medium text-brand-800 transition-colors hover:bg-brand-100"
        >
          <Sparkles className="size-4 text-brand-600" />
          <span className="flex-1">Customer AI Demo</span>
          <span className="text-brand-500 transition-transform group-hover:translate-x-0.5">→</span>
        </Link>
      </div>

      <nav className="flex-1 space-y-0.5 px-3 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const active =
            item.href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-surface-sunken text-stone-900"
                  : "text-stone-500 hover:bg-surface-muted hover:text-stone-800"
              )}
            >
              <Icon className={cn("size-4.5", active ? "text-brand-700" : "text-stone-400")} strokeWidth={2} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border-subtle px-4 py-4 space-y-3">
        <button
          onClick={() => {
            resetDemo();
            addToast("Demo data reset", "All conversations, bookings and stats restored.", "info");
          }}
          className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-stone-400 transition-colors hover:bg-surface-muted hover:text-stone-600 cursor-pointer"
        >
          <RotateCcw className="size-3.5" />
          Reset demo data
        </button>
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wide text-stone-400">Demo Pharmacy</p>
          <p className="text-sm font-semibold text-stone-800">Apotek Nord</p>
        </div>
        <DemoBadge />
      </div>
    </aside>
  );
}
