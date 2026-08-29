"use client";

import { useMemo } from "react";
import { Modal } from "@/components/ui/Modal";
import { Badge, statusLabel, statusVariant } from "@/components/ui/Badge";
import { usePharmaFlowStore } from "@/lib/store";
import { categorizeRequest } from "@/lib/ai-engine";
import type { RequestCategoryStat } from "@/lib/types";

export function CategoryDrilldownModal({
  stat,
  onClose,
}: {
  stat: RequestCategoryStat;
  onClose: () => void;
}) {
  const conversations = usePharmaFlowStore((s) => s.conversations);
  const inventory = usePharmaFlowStore((s) => s.inventory);

  const examples = useMemo(() => {
    const matches: {
      id: string;
      text: string;
      customerName: string;
      initials: string;
      time: string;
      conversationStatus: (typeof conversations)[number]["status"];
    }[] = [];

    for (const conversation of conversations) {
      for (const message of conversation.messages) {
        if (message.sender !== "customer" || !message.text) continue;
        const category = categorizeRequest(message.text, inventory);
        if (category !== stat.key) continue;
        matches.push({
          id: message.id,
          text: message.text,
          customerName: conversation.customerName,
          initials: conversation.initials,
          time: message.timestamp,
          conversationStatus: conversation.status,
        });
      }
    }

    return matches.slice(0, 12);
  }, [conversations, inventory, stat.key]);

  return (
    <Modal title={stat.label} onClose={onClose}>
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-surface-muted px-4 py-3">
            <p className="text-xs text-stone-500">Share of conversations</p>
            <p className="text-xl font-semibold text-stone-900 mt-0.5">{stat.value}%</p>
          </div>
          <div className="rounded-xl bg-surface-muted px-4 py-3">
            <p className="text-xs text-stone-500">Needed a pharmacist</p>
            <p className="text-xl font-semibold text-stone-900 mt-0.5">{stat.escalationRate}%</p>
          </div>
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-stone-400 mb-2">Recent examples</p>
          {examples.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border-subtle px-4 py-6 text-center">
              <p className="text-sm text-stone-500">
                No example conversations in this category yet during this demo session.
              </p>
              <p className="text-xs text-stone-400 mt-1.5">
                Try the customer AI chat and ask something in this category to see it appear here.
              </p>
            </div>
          ) : (
            <ul className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {examples.map((example) => (
                <li
                  key={example.id}
                  className="rounded-xl border border-border-subtle px-3.5 py-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm text-stone-800 min-w-0">&ldquo;{example.text}&rdquo;</p>
                    <Badge variant={statusVariant(example.conversationStatus)} className="shrink-0">
                      {statusLabel(example.conversationStatus)}
                    </Badge>
                  </div>
                  <p className="text-xs text-stone-400 mt-1.5">
                    {example.customerName} · {example.time}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <p className="text-xs text-stone-400 border-t border-border-subtle pt-3">
          Percentages reflect simulated historical volume. Examples above are drawn from actual conversations
          logged in this demo session, not a complete list of every request in this category.
        </p>
      </div>
    </Modal>
  );
}
