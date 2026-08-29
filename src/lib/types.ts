export type ConversationStatus = "resolved" | "ai-handling" | "pharmacist-needed";

export type MessageSender = "customer" | "ai" | "system";

export type MessageKind =
  | "text"
  | "activity"
  | "service-options"
  | "slots"
  | "booking-confirmation"
  | "order-status"
  | "inventory-result"
  | "medical-action"
  | "handoff";

export interface SlotOption {
  id: string;
  label: string;
  dayLabel: string;
  time: string;
  isoDate: string;
}

export interface MessageFeedback {
  reason: string;
  timestamp: string;
}

export interface ChatMessage {
  id: string;
  sender: MessageSender;
  kind: MessageKind;
  text?: string;
  timestamp: string;
  slots?: SlotOption[];
  serviceOptions?: string[];
  data?: Record<string, unknown>;
  feedback?: MessageFeedback;
}

export interface Conversation {
  id: string;
  customerName: string;
  initials: string;
  preview: string;
  time: string;
  status: ConversationStatus;
  priority: "normal" | "high";
  messages: ChatMessage[];
  isLive?: boolean;
}

export type BookingStatus = "confirmed" | "cancelled" | "rescheduled";

export interface Booking {
  id: string;
  isoDate: string;
  dateLabel: string;
  time: string;
  service: string;
  customerName: string;
  status: BookingStatus;
  createdBy: "ai" | "staff";
  isNew?: boolean;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  stock: number;
  aiQueriesToday: number;
  lastUpdated: string;
  aliases: string[];
}

export type KnowledgeCategory =
  | "opening-hours"
  | "services"
  | "pharmacy-info"
  | "faq"
  | "policies"
  | "ai-rules";

export interface KnowledgeEntry {
  id: string;
  category: KnowledgeCategory;
  title: string;
  content: string;
}

export type ActivityType = "resolved" | "booking" | "escalation" | "inventory";

export interface ActivityItem {
  id: string;
  time: string;
  type: ActivityType;
  title: string;
  detail: string;
}

export interface DashboardStats {
  customerRequests: number;
  resolvedByAI: number;
  humanHandoffs: number;
}

export interface BookingActivityStats {
  bookedByAI: number;
  rescheduledByAI: number;
  cancelledByAI: number;
}

export type RequestCategory =
  | "opening-hours"
  | "bookings"
  | "order-status"
  | "product-availability"
  | "general-questions"
  | "other";

export interface RequestCategoryStat {
  key: RequestCategory;
  label: string;
  value: number;
  escalationRate: number;
}
