"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Toaster } from "@/components/ui/Toaster";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar open={open} onClose={() => setOpen(false)} />

      {open && (
        <div
          className="fixed inset-0 z-30 bg-stone-900/30 lg:hidden"
          onClick={() => setOpen(false)}
          aria-hidden
        />
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <div className="flex items-center gap-3 border-b border-border-subtle bg-surface px-4 py-3 lg:hidden">
          <button
            onClick={() => setOpen(true)}
            className="flex size-9 items-center justify-center rounded-lg text-stone-500 hover:bg-surface-muted cursor-pointer"
            aria-label="Open menu"
          >
            <Menu className="size-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="flex size-7 items-center justify-center rounded-lg bg-brand-700 text-white">
              <span className="text-xs font-bold">P</span>
            </div>
            <span className="text-[15px] font-semibold tracking-tight text-stone-900">PharmaFlow</span>
          </div>
        </div>

        <main className="flex-1 min-w-0">{children}</main>
      </div>

      <Toaster />
    </div>
  );
}
