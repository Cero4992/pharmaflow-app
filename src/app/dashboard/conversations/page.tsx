"use client";

import { useState } from "react";
import { usePharmaFlowStore } from "@/lib/store";
import { Badge, statusLabel, statusVariant } from "@/components/ui/Badge";
import { MessageList } from "@/components/chat/MessageList";
import { cn } from "@/lib/utils";
import { Flag, MessagesSquare } from "lucide-react";

export default function ConversationsPage() {
  const conversations = usePharmaFlowStore((s) => s.conversations);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const activeId = selectedId ?? conversations[0]?.id ?? null;
  const active = conversations.find((c) => c.id === activeId);

  return (
    <div className="flex h-screen">
      <div className="flex w-[340px] shrink-0 flex-col border-r border-border-subtle bg-surface">
        <div className="px-5 py-5 border-b border-border-subtle">
          <h1 className="text-lg font-semibold text-stone-900">Conversations</h1>
          <p className="text-sm text-stone-500 mt-0.5">{conversations.length} conversations</p>
        </div>
        <div className="flex-1 overflow-y-auto">
          {conversations.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedId(c.id)}
              className={cn(
                "w-full text-left px-5 py-4 border-b border-border-subtle transition-colors relative",
                c.id === activeId ? "bg-surface-sunken" : "hover:bg-surface-muted"
              )}
            >
              {c.priority === "high" && (
                <span className="absolute left-0 top-0 h-full w-1 bg-rose-500" />
              )}
              <div className="flex items-center gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-800">
                  {c.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-stone-900 truncate">{c.customerName}</span>
                    <span className="text-[11px] text-stone-400 shrink-0">{c.time}</span>
                  </div>
                  <p className="text-xs text-stone-500 truncate mt-0.5">{c.preview}</p>
                </div>
              </div>
              <div className="mt-2 ml-12 flex items-center gap-2">
                <Badge variant={statusVariant(c.status)} dot>
                  {statusLabel(c.status)}
                </Badge>
                {c.messages.some((m) => m.feedback) && (
                  <span className="flex items-center gap-1 text-[11px] font-medium text-rose-600" title="Contains a customer-reported issue">
                    <Flag className="size-3" />
                    Reported
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col min-w-0">
        {active ? (
          <>
            <div className="flex items-center gap-3 border-b border-border-subtle px-6 py-4 bg-surface">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-800">
                {active.initials}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-stone-900">{active.customerName}</p>
                <p className="text-xs text-stone-500">Customer conversation</p>
              </div>
              <Badge variant={statusVariant(active.status)} dot>
                {statusLabel(active.status)}
              </Badge>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-6 bg-background">
              <MessageList messages={active.messages} interactive={false} />
            </div>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center text-stone-400 gap-2">
            <MessagesSquare className="size-8" />
            <p className="text-sm">Select a conversation</p>
          </div>
        )}
      </div>
    </div>
  );
}
