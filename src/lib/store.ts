"use client";

import { create } from "zustand";
import {
  initialActivity,
  initialBookingActivity,
  initialBookings,
  initialConversations,
  initialInventory,
  initialKnowledge,
  initialStats,
} from "./mock-data";
import type {
  ActivityItem,
  ActivityType,
  Booking,
  BookingActivityStats,
  BookingStatus,
  ChatMessage,
  Conversation,
  ConversationStatus,
  DashboardStats,
  KnowledgeCategory,
  KnowledgeEntry,
  Product,
} from "./types";
import { clampText, makeId, nowLabel } from "./utils";

const MESSAGE_TEXT_MAX_LENGTH = 500;
const KNOWLEDGE_TITLE_MAX_LENGTH = 120;
const KNOWLEDGE_CONTENT_MAX_LENGTH = 2000;
const FEEDBACK_REASON_MAX_LENGTH = 300;

export interface AiSettings {
  tone: "friendly" | "professional";
  handoffEnabled: boolean;
  bookingEnabled: boolean;
  inventoryEnabled: boolean;
}

export interface Toast {
  id: string;
  title: string;
  description?: string;
  variant: "success" | "info" | "warning";
}

interface PharmaFlowState {
  conversations: Conversation[];
  bookings: Booking[];
  inventory: Product[];
  knowledge: KnowledgeEntry[];
  activity: ActivityItem[];
  stats: DashboardStats;
  bookingActivity: BookingActivityStats;
  liveConversationId: string | null;
  toasts: Toast[];
  aiSettings: AiSettings;
  updateAiSettings: (partial: Partial<AiSettings>) => void;

  // derived helpers
  addActivity: (type: ActivityType, title: string, detail: string) => void;
  recordRequest: () => void;
  recordResolved: () => void;
  recordHandoff: () => void;

  ensureLiveConversation: () => string;
  appendMessage: (conversationId: string, message: ChatMessage) => void;
  setConversationStatus: (conversationId: string, status: ConversationStatus, priority?: "normal" | "high") => void;
  setConversationPreview: (conversationId: string, preview: string) => void;
  reportMessageFeedback: (conversationId: string, messageId: string, reason: string) => void;

  createBooking: (input: { service: string; time: string; isoDate: string; dateLabel: string; customerName?: string }) => Booking;
  queryInventory: (productId: string) => void;

  addKnowledge: (category: KnowledgeCategory, title: string, content: string) => void;
  updateKnowledge: (id: string, title: string, content: string) => void;
  removeKnowledge: (id: string) => void;

  updateBookingStatus: (bookingId: string, status: BookingStatus) => void;

  addToast: (title: string, description?: string, variant?: Toast["variant"]) => void;
  removeToast: (id: string) => void;

  resetDemo: () => void;
}

function freshState() {
  return {
    conversations: initialConversations.map((c) => ({ ...c, messages: [...c.messages] })),
    bookings: initialBookings.map((b) => ({ ...b })),
    inventory: initialInventory.map((p) => ({ ...p })),
    knowledge: initialKnowledge.map((k) => ({ ...k })),
    activity: initialActivity.map((a) => ({ ...a })),
    stats: { ...initialStats },
    bookingActivity: { ...initialBookingActivity },
    liveConversationId: null as string | null,
  };
}

const DEFAULT_AI_SETTINGS: AiSettings = {
  tone: "friendly",
  handoffEnabled: true,
  bookingEnabled: true,
  inventoryEnabled: true,
};

export const usePharmaFlowStore = create<PharmaFlowState>((set, get) => ({
  ...freshState(),
  toasts: [],
  aiSettings: { ...DEFAULT_AI_SETTINGS },
  updateAiSettings: (partial) => set((state) => ({ aiSettings: { ...state.aiSettings, ...partial } })),

  addActivity: (type, title, detail) =>
    set((state) => ({
      activity: [
        { id: makeId("act"), time: nowLabel(), type, title, detail },
        ...state.activity,
      ].slice(0, 24),
    })),

  recordRequest: () =>
    set((state) => ({ stats: { ...state.stats, customerRequests: state.stats.customerRequests + 1 } })),

  recordResolved: () =>
    set((state) => ({ stats: { ...state.stats, resolvedByAI: state.stats.resolvedByAI + 1 } })),

  recordHandoff: () =>
    set((state) => ({ stats: { ...state.stats, humanHandoffs: state.stats.humanHandoffs + 1 } })),

  ensureLiveConversation: () => {
    const existing = get().liveConversationId;
    if (existing) return existing;

    const id = makeId("conv-live");
    const conversation: Conversation = {
      id,
      customerName: "Live demo visitor",
      initials: "YOU",
      preview: "Chat started just now",
      time: nowLabel(),
      status: "ai-handling",
      priority: "normal",
      messages: [],
      isLive: true,
    };
    set((state) => ({
      conversations: [conversation, ...state.conversations],
      liveConversationId: id,
    }));
    return id;
  },

  appendMessage: (conversationId, message) => {
    const safeMessage = message.text
      ? { ...message, text: clampText(message.text, MESSAGE_TEXT_MAX_LENGTH) }
      : message;
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === conversationId
          ? { ...c, messages: [...c.messages, safeMessage], time: safeMessage.timestamp }
          : c
      ),
    }));
  },

  setConversationStatus: (conversationId, status, priority) =>
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === conversationId ? { ...c, status, priority: priority ?? c.priority } : c
      ),
    })),

  setConversationPreview: (conversationId, preview) =>
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === conversationId ? { ...c, preview } : c
      ),
    })),

  reportMessageFeedback: (conversationId, messageId, reason) =>
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === conversationId
          ? {
              ...c,
              messages: c.messages.map((m) =>
                m.id === messageId
                  ? {
                      ...m,
                      feedback: {
                        reason: clampText(reason, FEEDBACK_REASON_MAX_LENGTH) || "No reason given",
                        timestamp: nowLabel(),
                      },
                    }
                  : m
              ),
            }
          : c
      ),
    })),

  createBooking: (input) => {
    const booking: Booking = {
      id: makeId("bkg"),
      isoDate: input.isoDate,
      dateLabel: input.dateLabel,
      time: input.time,
      service: input.service,
      customerName: input.customerName ?? "Live demo visitor",
      status: "confirmed",
      createdBy: "ai",
      isNew: true,
    };
    set((state) => ({
      bookings: [booking, ...state.bookings],
      bookingActivity: { ...state.bookingActivity, bookedByAI: state.bookingActivity.bookedByAI + 1 },
    }));
    get().addActivity("booking", "Booking created", `${input.service} — ${input.dateLabel} ${input.time}`);
    return booking;
  },

  queryInventory: (productId) =>
    set((state) => ({
      inventory: state.inventory.map((p) =>
        p.id === productId ? { ...p, aiQueriesToday: p.aiQueriesToday + 1, lastUpdated: "just now" } : p
      ),
    })),

  addKnowledge: (category, title, content) =>
    set((state) => ({
      knowledge: [
        {
          id: makeId("kb"),
          category,
          title: clampText(title, KNOWLEDGE_TITLE_MAX_LENGTH),
          content: clampText(content, KNOWLEDGE_CONTENT_MAX_LENGTH),
        },
        ...state.knowledge,
      ],
    })),

  updateKnowledge: (id, title, content) =>
    set((state) => ({
      knowledge: state.knowledge.map((k) =>
        k.id === id
          ? {
              ...k,
              title: clampText(title, KNOWLEDGE_TITLE_MAX_LENGTH),
              content: clampText(content, KNOWLEDGE_CONTENT_MAX_LENGTH),
            }
          : k
      ),
    })),

  removeKnowledge: (id) =>
    set((state) => ({ knowledge: state.knowledge.filter((k) => k.id !== id) })),

  updateBookingStatus: (bookingId, status) =>
    set((state) => ({
      bookings: state.bookings.map((b) => (b.id === bookingId ? { ...b, status } : b)),
    })),

  addToast: (title, description, variant = "info") =>
    set((state) => ({
      toasts: [...state.toasts, { id: makeId("toast"), title, description, variant }],
    })),

  removeToast: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),

  resetDemo: () => set(() => ({ ...freshState(), toasts: [], aiSettings: { ...DEFAULT_AI_SETTINGS } })),
}));
