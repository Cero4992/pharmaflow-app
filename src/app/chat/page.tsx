import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import { ChatWindow } from "@/components/chat/ChatWindow";
import { Toaster } from "@/components/ui/Toaster";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { PHARMACY_PROFILE } from "@/lib/mock-data";

export default function CustomerChatPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-50/60 via-background to-background flex flex-col items-center px-4 py-10">
      <div className="w-full max-w-xl flex items-center justify-between mb-5">
        <Link
          href="/dashboard"
          className="flex items-center gap-1.5 text-sm font-medium text-stone-500 hover:text-stone-800 transition-colors"
        >
          <ArrowLeft className="size-4" />
          Back to staff dashboard
        </Link>
        <DemoBadge />
      </div>

      <div className="w-full max-w-xl flex flex-col rounded-3xl border border-border-subtle bg-surface shadow-xl shadow-stone-900/5 overflow-hidden" style={{ height: "680px" }}>
        <div className="flex items-center gap-3 border-b border-border-subtle px-5 py-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-700 text-white">
            <Sparkles className="size-5" strokeWidth={2.5} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-stone-900">{PHARMACY_PROFILE.name}</p>
            <p className="text-xs text-stone-500">AI assistant · {PHARMACY_PROFILE.city}</p>
          </div>
          <div className="flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-medium text-brand-700">
            <span className="size-1.5 rounded-full bg-brand-500 animate-pulse-soft" />
            Available 24/7
          </div>
        </div>

        <ChatWindow />
      </div>

      <p className="max-w-xl text-center text-xs text-stone-400 mt-5">
        This is a simulated demo of the customer-facing PharmaFlow assistant. No real patient data, prescriptions or
        pharmacy systems are used.
      </p>

      <Toaster />
    </div>
  );
}
