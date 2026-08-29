"use client";

import { useEffect } from "react";
import { CheckCircle2, Info, TriangleAlert, X } from "lucide-react";
import { usePharmaFlowStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const ICONS = {
  success: CheckCircle2,
  info: Info,
  warning: TriangleAlert,
};

const ICON_CLASSES = {
  success: "text-brand-600",
  info: "text-sky-600",
  warning: "text-amber-600",
};

function ToastItem({ id, title, description, variant }: { id: string; title: string; description?: string; variant: "success" | "info" | "warning" }) {
  const removeToast = usePharmaFlowStore((s) => s.removeToast);
  const Icon = ICONS[variant];

  useEffect(() => {
    const t = setTimeout(() => removeToast(id), 4000);
    return () => clearTimeout(t);
  }, [id, removeToast]);

  return (
    <div className="animate-slide-up flex items-start gap-3 rounded-xl border border-border-subtle bg-surface p-4 shadow-lg shadow-stone-900/10 w-80">
      <Icon className={cn("size-5 shrink-0 mt-0.5", ICON_CLASSES[variant])} />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-stone-900">{title}</p>
        {description && <p className="text-xs text-stone-500 mt-0.5">{description}</p>}
      </div>
      <button
        onClick={() => removeToast(id)}
        className="text-stone-400 hover:text-stone-600 cursor-pointer"
        aria-label="Dismiss"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}

export function Toaster() {
  const toasts = usePharmaFlowStore((s) => s.toasts);

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5">
      {toasts.map((t) => (
        <ToastItem key={t.id} {...t} />
      ))}
    </div>
  );
}
