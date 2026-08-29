"use client";

import { useEffect, useRef } from "react";
import type { ChatMessage, SlotOption } from "@/lib/types";
import { ChatMessageBubble } from "./ChatMessageBubble";

export function MessageList({
  messages,
  interactive = false,
  allowFeedback = false,
  onSelectSlot,
  onSelectService,
  onTalkToPharmacist,
  onReportIssue,
}: {
  messages: ChatMessage[];
  interactive?: boolean;
  allowFeedback?: boolean;
  onSelectSlot?: (slot: SlotOption, message: ChatMessage) => void;
  onSelectService?: (service: string, message: ChatMessage) => void;
  onTalkToPharmacist?: (message: ChatMessage) => void;
  onReportIssue?: (message: ChatMessage) => void;
}) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length]);

  const lastId = messages[messages.length - 1]?.id;

  return (
    <div className="flex flex-col gap-3">
      {messages.map((message) => (
        <div key={message.id} className="animate-fade-in">
          <ChatMessageBubble
            message={message}
            interactive={interactive && message.id === lastId}
            allowFeedback={allowFeedback}
            onSelectSlot={(slot) => onSelectSlot?.(slot, message)}
            onSelectService={(service) => onSelectService?.(service, message)}
            onTalkToPharmacist={() => onTalkToPharmacist?.(message)}
            onReportIssue={() => onReportIssue?.(message)}
          />
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
