"use client";

import { CheckCircle2, Clock, Flag, Loader2, Package, Sparkles, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ChatMessage, SlotOption } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { TALK_TO_PHARMACIST_OPTION } from "@/lib/ai-engine";

function AiAvatar() {
  return (
    <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-700 text-white">
      <Sparkles className="size-3.5" strokeWidth={2.5} />
    </div>
  );
}

function Bubble({ children, tone = "ai" }: { children: React.ReactNode; tone?: "ai" | "customer" }) {
  return (
    <div
      className={cn(
        "max-w-[85%] rounded-2xl px-4 py-2.5 text-[14px] leading-relaxed",
        tone === "ai"
          ? "rounded-bl-sm bg-surface-muted text-stone-800"
          : "rounded-br-sm bg-brand-700 text-white"
      )}
    >
      {children}
    </div>
  );
}

function SlotGrid({
  slots,
  interactive,
  onSelect,
}: {
  slots: SlotOption[];
  interactive: boolean;
  onSelect?: (slot: SlotOption) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2 mt-3">
      {slots.map((slot) => (
        <button
          key={slot.id}
          disabled={!interactive}
          onClick={() => onSelect?.(slot)}
          className={cn(
            "rounded-xl border px-3 py-2 text-left transition-colors",
            interactive
              ? "border-brand-200 bg-white hover:border-brand-400 hover:bg-brand-50 cursor-pointer"
              : "border-border-subtle bg-white/60 cursor-default"
          )}
        >
          <div className="text-[11px] font-medium text-stone-400">{slot.dayLabel}</div>
          <div className="text-sm font-semibold text-stone-800">{slot.time}</div>
        </button>
      ))}
    </div>
  );
}

export function ChatMessageBubble({
  message,
  interactive = false,
  allowFeedback = false,
  onSelectSlot,
  onSelectService,
  onTalkToPharmacist,
  onReportIssue,
}: {
  message: ChatMessage;
  interactive?: boolean;
  allowFeedback?: boolean;
  onSelectSlot?: (slot: SlotOption) => void;
  onSelectService?: (service: string) => void;
  onTalkToPharmacist?: () => void;
  onReportIssue?: () => void;
}) {
  if (message.sender === "system") {
    return (
      <div className="flex justify-center py-1">
        <span className="text-xs text-stone-400">{message.text}</span>
      </div>
    );
  }

  if (message.kind === "activity") {
    return (
      <div className="flex items-center gap-2 pl-9 py-0.5">
        <Loader2 className="size-3.5 animate-spin text-stone-400" />
        <span className="text-xs italic text-stone-400">{message.text}</span>
      </div>
    );
  }

  const isCustomer = message.sender === "customer";
  const showFeedbackRow = !isCustomer && (allowFeedback || !!message.feedback);

  return (
    <div className="flex flex-col gap-1">
      <div className={cn("flex items-end gap-2", isCustomer ? "justify-end" : "justify-start")}>
        {!isCustomer && <AiAvatar />}

        {message.kind === "text" || message.kind === "inventory-result" ? (
        <Bubble tone={isCustomer ? "customer" : "ai"}>{message.text}</Bubble>
      ) : message.kind === "service-options" ? (
        <div className="max-w-[85%] rounded-2xl rounded-bl-sm border border-border-subtle bg-surface-muted px-4 py-3">
          {message.text && <p className="text-[14px] text-stone-800 mb-3">{message.text}</p>}
          <div className="flex flex-col gap-1.5">
            {(message.serviceOptions ?? []).map((service) => (
              <button
                key={service}
                disabled={!interactive}
                onClick={() => onSelectService?.(service)}
                className={cn(
                  "rounded-xl border px-3.5 py-2 text-left text-sm font-medium transition-colors",
                  interactive
                    ? "border-brand-200 bg-white text-stone-800 hover:border-brand-400 hover:bg-brand-50 cursor-pointer"
                    : "border-border-subtle bg-white/60 text-stone-500 cursor-default"
                )}
              >
                {service}
              </button>
            ))}
          </div>
          <button
            disabled={!interactive}
            onClick={() => onSelectService?.(TALK_TO_PHARMACIST_OPTION)}
            className={cn(
              "mt-2.5 flex items-center gap-1.5 text-xs font-medium transition-colors",
              interactive ? "text-stone-500 hover:text-brand-700 cursor-pointer" : "text-stone-400 cursor-default"
            )}
          >
            <UserRound className="size-3.5" />
            Not sure — talk to a pharmacist instead
          </button>
        </div>
      ) : message.kind === "slots" ? (
        <div className="max-w-[85%] rounded-2xl rounded-bl-sm border border-border-subtle bg-surface-muted px-4 py-3">
          {message.text && <p className="text-[14px] text-stone-800 mb-1">{message.text}</p>}
          <SlotGrid slots={message.slots ?? []} interactive={interactive} onSelect={onSelectSlot} />
        </div>
      ) : message.kind === "booking-confirmation" ? (
        <div className="max-w-[85%] rounded-2xl rounded-bl-sm border border-brand-200 bg-brand-50 px-4 py-3">
          <div className="flex items-center gap-2 text-brand-800">
            <CheckCircle2 className="size-4.5 shrink-0" />
            <span className="text-sm font-semibold">Booking confirmed</span>
          </div>
          <p className="text-[14px] text-brand-900/80 mt-1">{message.text}</p>
        </div>
      ) : message.kind === "order-status" ? (
        <div className="max-w-[85%] rounded-2xl rounded-bl-sm border border-border-subtle bg-surface-muted px-4 py-3">
          {message.text && <p className="text-[14px] text-stone-800 mb-2">{message.text}</p>}
          <div className="flex items-center gap-3 rounded-xl bg-white border border-border-subtle px-3.5 py-3">
            <span className="flex size-9 items-center justify-center rounded-lg bg-sky-50 text-sky-600 shrink-0">
              <Package className="size-4.5" />
            </span>
            <div className="min-w-0">
              <p className="text-xs text-stone-400">Order {String(message.data?.orderNumber ?? "")}</p>
              <p className="text-sm font-semibold text-stone-800">{String(message.data?.status ?? "")}</p>
            </div>
          </div>
          {!!message.data?.eta && <p className="text-xs text-stone-500 mt-2">{String(message.data.eta)}</p>}
        </div>
      ) : message.kind === "medical-action" ? (
        <div className="max-w-[85%] space-y-2.5">
          <Bubble tone="ai">{message.text}</Bubble>
          <Button
            variant="outline"
            size="sm"
            disabled={!interactive}
            onClick={onTalkToPharmacist}
            className="ml-1"
          >
            <UserRound className="size-3.5" />
            Talk to a pharmacist
          </Button>
        </div>
      ) : message.kind === "handoff" ? (
        <div className="max-w-[85%] rounded-2xl rounded-bl-sm border border-amber-200 bg-amber-50 px-4 py-3">
          <div className="flex items-center gap-2 text-amber-800">
            <UserRound className="size-4.5 shrink-0" />
            <span className="text-sm font-semibold">Handing over to pharmacy staff</span>
          </div>
          <div className="mt-2 space-y-1 text-[13px] text-amber-900/80">
            <div className="flex items-center gap-1.5">
              <Clock className="size-3.5" />
              Estimated response: {String(message.data?.eta ?? "2-5 minutes")}
            </div>
            <div className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-amber-500 animate-pulse-soft" />
              Status: Waiting for pharmacist
            </div>
          </div>
        </div>
        ) : null}
      </div>

      {showFeedbackRow && (
        <div className="pl-9">
          {message.feedback ? (
            <span className="inline-flex items-center gap-1 text-[11px] text-stone-400">
              <Flag className="size-3" />
              Reported: {message.feedback.reason}
            </span>
          ) : (
            <button
              onClick={onReportIssue}
              className="inline-flex items-center gap-1 text-[11px] text-stone-300 hover:text-rose-600 transition-colors cursor-pointer"
            >
              <Flag className="size-3" />
              Report an issue
            </button>
          )}
        </div>
      )}
    </div>
  );
}
