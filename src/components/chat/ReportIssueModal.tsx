"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/lib/types";

const REASON_OPTIONS = [
  "Gave wrong information",
  "Didn't understand my question",
  "Repeated itself / got stuck",
  "Assumed something I didn't say",
  "Other",
];

const DETAIL_MAX_LENGTH = 300;

export function ReportIssueModal({
  message,
  onClose,
  onSubmit,
}: {
  message: ChatMessage;
  onClose: () => void;
  onSubmit: (reason: string) => void;
}) {
  const [selectedReason, setSelectedReason] = useState<string | null>(null);
  const [detail, setDetail] = useState("");

  const canSubmit = !!selectedReason || detail.trim().length > 0;

  return (
    <Modal title="Report an issue" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!canSubmit) return;
          const combined = [selectedReason, detail.trim()].filter(Boolean).join(" — ");
          onSubmit(combined);
        }}
        className="space-y-4"
      >
        <div className="rounded-xl bg-surface-muted px-3.5 py-3">
          <p className="text-xs text-stone-400 mb-1">The response you&apos;re reporting</p>
          <p className="text-sm text-stone-700 line-clamp-3">{message.text || "(this step of the conversation)"}</p>
        </div>

        <div>
          <label className="text-xs font-medium text-stone-500">What went wrong?</label>
          <div className="mt-2 flex flex-col gap-1.5">
            {REASON_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setSelectedReason(option)}
                className={cn(
                  "rounded-lg border px-3 py-2 text-left text-sm transition-colors cursor-pointer",
                  selectedReason === option
                    ? "border-brand-400 bg-brand-50 text-brand-800 font-medium"
                    : "border-border-subtle text-stone-600 hover:border-brand-200 hover:bg-surface-muted"
                )}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs font-medium text-stone-500">Anything else? (optional)</label>
          <textarea
            value={detail}
            onChange={(e) => setDetail(e.target.value)}
            rows={3}
            maxLength={DETAIL_MAX_LENGTH}
            placeholder="Tell us more about what happened…"
            className="mt-1 w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-sm outline-none placeholder:text-stone-400 focus:border-brand-400 focus:ring-2 focus:ring-brand-100 resize-none"
          />
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" disabled={!canSubmit}>
            Send report
          </Button>
        </div>
      </form>
    </Modal>
  );
}
