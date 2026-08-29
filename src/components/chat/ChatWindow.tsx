"use client";

import { useEffect, useRef, useState } from "react";
import { SendHorizontal, Sparkles } from "lucide-react";
import { usePharmaFlowStore } from "@/lib/store";
import {
  bookingClarificationOptions,
  buildHoursAnswer,
  buildInventoryAnswer,
  classifyIntent,
  detectService,
  detectServiceFromClarification,
  generateSlots,
  GREETING_TEXT,
  isSelfReferentialPushback,
  MEDICAL_REFUSAL_TEXT,
  MISUNDERSTANDING_FALLBACK_TEXT,
  MOCK_ORDER,
  SUGGESTED_PROMPTS,
  TALK_TO_PHARMACIST_OPTION,
  UNKNOWN_FALLBACK_TEXT,
} from "@/lib/ai-engine";
import { makeId, nowLabel, sleep } from "@/lib/utils";
import type { ChatMessage, SlotOption } from "@/lib/types";
import { MessageList } from "./MessageList";
import { ReportIssueModal } from "./ReportIssueModal";

const CHAT_MESSAGE_MAX_LENGTH = 500;
const MAX_CLARIFICATION_ATTEMPTS = 2;

interface BookingClarification {
  attempts: number;
  options: string[];
}

export function ChatWindow() {
  const ensureLiveConversation = usePharmaFlowStore((s) => s.ensureLiveConversation);
  const appendMessage = usePharmaFlowStore((s) => s.appendMessage);
  const conversations = usePharmaFlowStore((s) => s.conversations);
  const inventory = usePharmaFlowStore((s) => s.inventory);
  const recordRequest = usePharmaFlowStore((s) => s.recordRequest);
  const recordResolved = usePharmaFlowStore((s) => s.recordResolved);
  const recordHandoff = usePharmaFlowStore((s) => s.recordHandoff);
  const setConversationStatus = usePharmaFlowStore((s) => s.setConversationStatus);
  const setConversationPreview = usePharmaFlowStore((s) => s.setConversationPreview);
  const createBooking = usePharmaFlowStore((s) => s.createBooking);
  const queryInventory = usePharmaFlowStore((s) => s.queryInventory);
  const addActivity = usePharmaFlowStore((s) => s.addActivity);
  const addToast = usePharmaFlowStore((s) => s.addToast);
  const aiSettings = usePharmaFlowStore((s) => s.aiSettings);
  const reportMessageFeedback = usePharmaFlowStore((s) => s.reportMessageFeedback);

  const [conversationId, setConversationId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [bookingClarification, setBookingClarification] = useState<BookingClarification | null>(null);
  const [reportingMessage, setReportingMessage] = useState<ChatMessage | null>(null);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    setConversationId(ensureLiveConversation());
  }, [ensureLiveConversation]);

  const conversation = conversations.find((c) => c.id === conversationId);

  useEffect(() => {
    if (conversation && conversation.messages.length === 0) {
      appendMessage(conversation.id, {
        id: makeId("msg"),
        sender: "ai",
        kind: "text",
        text: GREETING_TEXT,
        timestamp: nowLabel(),
      });
    }
  }, [conversation, appendMessage]);

  async function runHandoff(id: string, activityDetail: string, previewText?: string) {
    await sleep(500);
    appendMessage(id, { id: makeId("msg"), sender: "ai", kind: "activity", text: "Handing over to pharmacy staff…", timestamp: nowLabel() });
    await sleep(900);
    appendMessage(id, { id: makeId("msg"), sender: "ai", kind: "handoff", timestamp: nowLabel(), data: { eta: "2-5 minutes" } });

    setConversationStatus(id, "pharmacist-needed", "high");
    if (previewText) setConversationPreview(id, previewText);
    recordHandoff();
    addActivity("escalation", "Escalated to pharmacist", activityDetail);
    addToast("Handing over to a pharmacist", "Estimated response time: 2-5 minutes.", "warning");
  }

  async function presentBookingSlots(id: string, service: string) {
    await sleep(500);
    appendMessage(id, { id: makeId("msg"), sender: "ai", kind: "activity", text: "Checking available appointments…", timestamp: nowLabel() });
    await sleep(900);
    const slots = generateSlots();
    appendMessage(id, {
      id: makeId("msg"),
      sender: "ai",
      kind: "slots",
      text: `Good news — here's what's available for a ${service}:`,
      slots,
      data: { service },
      timestamp: nowLabel(),
    });
    setConversationPreview(id, `Booking request — ${service}`);
  }

  async function askWhichService(id: string, question: string, options: string[]) {
    await sleep(500);
    appendMessage(id, {
      id: makeId("msg"),
      sender: "ai",
      kind: "service-options",
      text: question,
      serviceOptions: options,
      timestamp: nowLabel(),
    });
    setConversationPreview(id, "Booking request — choosing service");
  }

  async function runTurn(rawText: string) {
    const text = rawText.trim().slice(0, CHAT_MESSAGE_MAX_LENGTH);
    if (!conversationId || isProcessing || !text) return;
    const id = conversationId;

    appendMessage(id, { id: makeId("msg"), sender: "customer", kind: "text", text, timestamp: nowLabel() });
    recordRequest();
    setInput("");
    setIsProcessing(true);

    // Applies to every flow, not just booking: if the customer is pushing
    // back on something the AI just said or assumed ("who said I wanted
    // that?"), never reclassify that pushback text for keywords — a product
    // or service name inside it would otherwise get matched and the AI would
    // confidently repeat the very claim being questioned. Acknowledge and
    // ask instead.
    if (isSelfReferentialPushback(text)) {
      setBookingClarification(null);
      await sleep(500);
      appendMessage(id, { id: makeId("msg"), sender: "ai", kind: "text", text: MISUNDERSTANDING_FALLBACK_TEXT, timestamp: nowLabel() });
      setIsProcessing(false);
      return;
    }

    // If we're mid-clarification on which service to book, try to resolve the
    // reply in that context first — rather than blindly reclassifying it from
    // scratch and risking repeating the same card that caused the confusion.
    if (bookingClarification) {
      const resolvedService = detectServiceFromClarification(text);
      if (resolvedService) {
        setBookingClarification(null);
        await presentBookingSlots(id, resolvedService);
        setIsProcessing(false);
        return;
      }

      const { intent: freshIntent } = classifyIntent(text, inventory);
      const isTopicChange = freshIntent !== "booking" && freshIntent !== "unknown";

      if (!isTopicChange) {
        if (bookingClarification.attempts >= MAX_CLARIFICATION_ATTEMPTS) {
          setBookingClarification(null);
          await sleep(400);
          appendMessage(id, {
            id: makeId("msg"),
            sender: "ai",
            kind: "text",
            text: "No worries — let's get a pharmacist to sort out the right option with you directly.",
            timestamp: nowLabel(),
          });
          await runHandoff(id, "Needed help choosing what to book", "Needed help choosing what to book");
          setIsProcessing(false);
          return;
        }

        setBookingClarification({ ...bookingClarification, attempts: bookingClarification.attempts + 1 });
        await askWhichService(
          id,
          "Sorry — I didn't quite catch that. Which of these would you like?",
          bookingClarification.options
        );
        setIsProcessing(false);
        return;
      }

      // The customer changed topic — drop the pending clarification and fall
      // through to a fresh, normal classification of their message below.
      setBookingClarification(null);
    }

    const { intent, product } = classifyIntent(text, inventory);

    if (intent === "handoff-request") {
      await runHandoff(id, "Customer requested human help", "Requested to speak with a pharmacist");
    } else if (intent === "medical") {
      await sleep(500);
      appendMessage(id, { id: makeId("msg"), sender: "ai", kind: "activity", text: "Reviewing your question…", timestamp: nowLabel() });
      await sleep(700);
      appendMessage(id, { id: makeId("msg"), sender: "ai", kind: "medical-action", text: MEDICAL_REFUSAL_TEXT, timestamp: nowLabel() });
      setConversationPreview(id, text);
    } else if (intent === "booking" && !aiSettings.bookingEnabled) {
      await sleep(500);
      appendMessage(id, {
        id: makeId("msg"),
        sender: "ai",
        kind: "text",
        text: "Online booking is temporarily paused by pharmacy staff. I can connect you with a pharmacist to book instead.",
        timestamp: nowLabel(),
      });
      setConversationPreview(id, text);
    } else if (intent === "booking") {
      const service = detectService(text);
      if (service) {
        await presentBookingSlots(id, service);
      } else {
        const { question, options } = bookingClarificationOptions(text);
        setBookingClarification({ attempts: 1, options });
        await askWhichService(id, question, options);
      }
    } else if (intent === "inventory" && !aiSettings.inventoryEnabled) {
      await sleep(500);
      appendMessage(id, {
        id: makeId("msg"),
        sender: "ai",
        kind: "text",
        text: "Live inventory lookup is currently disabled by pharmacy staff. A pharmacist can check stock for you.",
        timestamp: nowLabel(),
      });
      setConversationPreview(id, text);
    } else if (intent === "inventory") {
      await sleep(500);
      appendMessage(id, { id: makeId("msg"), sender: "ai", kind: "activity", text: "Checking pharmacy inventory…", timestamp: nowLabel() });
      await sleep(800);
      if (product) queryInventory(product.id);
      appendMessage(id, { id: makeId("msg"), sender: "ai", kind: "inventory-result", text: buildInventoryAnswer(product), timestamp: nowLabel() });
      recordResolved();
      setConversationStatus(id, "resolved");
      setConversationPreview(id, text);
      addActivity("inventory", "Inventory question resolved", `"${product?.name ?? text}"`);
    } else if (intent === "order") {
      await sleep(500);
      appendMessage(id, { id: makeId("msg"), sender: "ai", kind: "activity", text: "Looking up your order…", timestamp: nowLabel() });
      await sleep(800);
      appendMessage(id, {
        id: makeId("msg"),
        sender: "ai",
        kind: "order-status",
        text: "I found your most recent order:",
        data: { orderNumber: MOCK_ORDER.orderNumber, status: MOCK_ORDER.status, eta: MOCK_ORDER.detail },
        timestamp: nowLabel(),
      });
      recordResolved();
      setConversationStatus(id, "resolved");
      setConversationPreview(id, `Order status — ${MOCK_ORDER.orderNumber}`);
      addActivity("resolved", "AI resolved customer question", `Order status — ${MOCK_ORDER.orderNumber}`);
    } else if (intent === "hours") {
      await sleep(500);
      appendMessage(id, { id: makeId("msg"), sender: "ai", kind: "activity", text: "Checking pharmacy hours…", timestamp: nowLabel() });
      await sleep(600);
      appendMessage(id, { id: makeId("msg"), sender: "ai", kind: "text", text: buildHoursAnswer(text), timestamp: nowLabel() });
      recordResolved();
      setConversationStatus(id, "resolved");
      setConversationPreview(id, text);
      addActivity("resolved", "AI resolved customer question", `"${text}"`);
    } else {
      await sleep(600);
      appendMessage(id, { id: makeId("msg"), sender: "ai", kind: "text", text: UNKNOWN_FALLBACK_TEXT, timestamp: nowLabel() });
      setConversationPreview(id, text);
    }

    setIsProcessing(false);
  }

  async function handleSelectService(service: string) {
    if (!conversationId || isProcessing) return;
    const id = conversationId;
    setBookingClarification(null);

    if (service === TALK_TO_PHARMACIST_OPTION) {
      appendMessage(id, {
        id: makeId("msg"),
        sender: "customer",
        kind: "text",
        text: "I'd rather talk to a pharmacist about this.",
        timestamp: nowLabel(),
      });
      recordRequest();
      setIsProcessing(true);
      await runHandoff(id, "Preferred to speak with a pharmacist while booking", "Requested to speak with a pharmacist");
      setIsProcessing(false);
      return;
    }

    appendMessage(id, { id: makeId("msg"), sender: "customer", kind: "text", text: service, timestamp: nowLabel() });
    recordRequest();
    setIsProcessing(true);
    await presentBookingSlots(id, service);
    setIsProcessing(false);
  }

  async function handleSelectSlot(slot: SlotOption, message: ChatMessage) {
    if (!conversationId || isProcessing) return;
    const id = conversationId;
    const service = (message.data?.service as string) ?? "TBE vaccination";
    const dayText = slot.dayLabel === "Today" ? "today" : slot.dayLabel === "Tomorrow" ? "tomorrow" : slot.dayLabel;

    appendMessage(id, {
      id: makeId("msg"),
      sender: "customer",
      kind: "text",
      text: `${slot.dayLabel} at ${slot.time} works for me.`,
      timestamp: nowLabel(),
    });
    recordRequest();
    setIsProcessing(true);

    await sleep(500);
    appendMessage(id, { id: makeId("msg"), sender: "ai", kind: "activity", text: "Creating booking…", timestamp: nowLabel() });
    await sleep(900);

    createBooking({ service, time: slot.time, isoDate: slot.isoDate, dateLabel: slot.dayLabel, customerName: "Live demo visitor" });

    appendMessage(id, {
      id: makeId("msg"),
      sender: "ai",
      kind: "booking-confirmation",
      text: `You're booked for ${dayText} at ${slot.time} for a ${service} at Apotek Nord. A confirmation has been added to your account.`,
      timestamp: nowLabel(),
    });

    recordResolved();
    setConversationStatus(id, "resolved");
    setConversationPreview(id, `Booked ${service} — ${slot.dayLabel} ${slot.time}`);
    addToast("Booking confirmed", `${service} — ${slot.dayLabel} at ${slot.time}`, "success");

    setIsProcessing(false);
  }

  async function handleTalkToPharmacist() {
    if (!conversationId || isProcessing) return;
    const id = conversationId;
    setBookingClarification(null);
    setIsProcessing(true);
    await runHandoff(id, "Medical question");
    setIsProcessing(false);
  }

  function handleSubmitReport(reason: string) {
    if (!conversationId || !reportingMessage) return;
    reportMessageFeedback(conversationId, reportingMessage.id, reason);
    addToast("Thanks for the feedback", "We've flagged this for staff to review.", "success");
    setReportingMessage(null);
  }

  return (
    <div className="flex flex-1 min-h-0 flex-col">
      <div className="flex-1 min-h-0 overflow-y-auto px-5 py-5">
        {conversation && (
          <MessageList
            messages={conversation.messages}
            interactive={!isProcessing}
            allowFeedback
            onSelectSlot={handleSelectSlot}
            onSelectService={handleSelectService}
            onTalkToPharmacist={handleTalkToPharmacist}
            onReportIssue={setReportingMessage}
          />
        )}
        {isProcessing === false && conversation?.messages.length === 0 && (
          <div className="flex h-full items-center justify-center text-sm text-stone-400">Starting conversation…</div>
        )}
      </div>

      <div className="border-t border-border-subtle px-5 py-3">
        <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
          {SUGGESTED_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              onClick={() => runTurn(prompt)}
              disabled={isProcessing}
              className="shrink-0 rounded-full border border-border-subtle bg-surface-muted px-3.5 py-1.5 text-xs font-medium text-stone-600 transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-800 disabled:opacity-50 cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runTurn(input);
          }}
          className="flex items-center gap-2 mt-1"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isProcessing}
            placeholder="Type a message…"
            maxLength={CHAT_MESSAGE_MAX_LENGTH}
            className="flex-1 rounded-xl border border-border-subtle bg-white px-4 py-2.5 text-sm text-stone-800 outline-none placeholder:text-stone-400 focus:border-brand-400 focus:ring-2 focus:ring-brand-100 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={isProcessing || !input.trim()}
            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-700 text-white transition-colors hover:bg-brand-800 disabled:opacity-40 cursor-pointer"
            aria-label="Send"
          >
            {isProcessing ? <Sparkles className="size-4 animate-pulse-soft" /> : <SendHorizontal className="size-4" />}
          </button>
        </form>
      </div>

      {reportingMessage && (
        <ReportIssueModal
          message={reportingMessage}
          onClose={() => setReportingMessage(null)}
          onSubmit={handleSubmitReport}
        />
      )}
    </div>
  );
}
