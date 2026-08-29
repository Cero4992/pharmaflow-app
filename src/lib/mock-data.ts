import type {
  ActivityItem,
  Booking,
  BookingActivityStats,
  ChatMessage,
  Conversation,
  DashboardStats,
  KnowledgeEntry,
  Product,
  RequestCategoryStat,
} from "./types";
import { toLocalIso } from "./utils";

function addDays(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}

const isoOf = toLocalIso;

function labelOf(days: number) {
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  return addDays(days).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export const TODAY_ISO = isoOf(new Date());

// ---------------------------------------------------------------------------
// Inventory
// ---------------------------------------------------------------------------

export const initialInventory: Product[] = [
  {
    id: "prod-ipren-400",
    name: "Ipren 400 mg",
    category: "Pain relief",
    stock: 17,
    aiQueriesToday: 9,
    lastUpdated: "12 min ago",
    aliases: ["ipren", "ibuprofen"],
  },
  {
    id: "prod-alvedon-500",
    name: "Alvedon 500 mg",
    category: "Pain relief",
    stock: 42,
    aiQueriesToday: 14,
    lastUpdated: "6 min ago",
    aliases: ["alvedon", "paracetamol"],
  },
  {
    id: "prod-effaclar",
    name: "La Roche-Posay Effaclar",
    category: "Skincare",
    stock: 8,
    aiQueriesToday: 3,
    lastUpdated: "31 min ago",
    aliases: ["effaclar", "la roche", "la roche-posay"],
  },
  {
    id: "prod-magnesium-200",
    name: "Magnesium 200 mg",
    category: "Supplements",
    stock: 21,
    aiQueriesToday: 6,
    lastUpdated: "18 min ago",
    aliases: ["magnesium"],
  },
  {
    id: "prod-nikotinell",
    name: "Nikotinell 25 mg Depotplåster",
    category: "Smoking cessation",
    stock: 13,
    aiQueriesToday: 2,
    lastUpdated: "1 h ago",
    aliases: ["nikotinell", "nicotine patch"],
  },
  {
    id: "prod-loratadin",
    name: "Loratadin Orifarm 10 mg",
    category: "Allergy",
    stock: 0,
    aiQueriesToday: 4,
    lastUpdated: "44 min ago",
    aliases: ["loratadin", "allergy tablets"],
  },
  {
    id: "prod-vitamin-d",
    name: "Vitamin D3 25 µg",
    category: "Supplements",
    stock: 36,
    aiQueriesToday: 5,
    lastUpdated: "2 h ago",
    aliases: ["vitamin d", "d-vitamin"],
  },
];

// ---------------------------------------------------------------------------
// Knowledge base
// ---------------------------------------------------------------------------

export const initialKnowledge: KnowledgeEntry[] = [
  {
    id: "kb-hours",
    category: "opening-hours",
    title: "Weekly opening hours",
    content: "Mon–Fri 08:00–19:00\nSat 09:00–16:00\nSun 10:00–15:00",
  },
  {
    id: "kb-services",
    category: "services",
    title: "Services offered in-store",
    content: "Vaccinations (TBE, COVID-19, seasonal flu)\nBlood pressure checks\nPharmacist consultations\nOnline order pickup",
  },
  {
    id: "kb-info",
    category: "pharmacy-info",
    title: "Pharmacy information",
    content: "Apotek Nord\nKyrkogatan 12, 553 16 Jönköping\nPhone: 036-100 200\norder@apoteknord-demo.se",
  },
  {
    id: "kb-faq-1",
    category: "faq",
    title: "How do I book a vaccination?",
    content: "Ask the AI assistant to book a vaccination, or call the pharmacy directly. Available times are shown instantly.",
  },
  {
    id: "kb-faq-2",
    category: "faq",
    title: "Where is the pharmacy?",
    content: "Apotek Nord is located at Kyrkogatan 12 in central Jönköping, next to Västra torget.",
  },
  {
    id: "kb-faq-3",
    category: "faq",
    title: "What payment methods do you accept?",
    content: "Card, Swish, and pharmacy gift cards. Cash is not accepted.",
  },
  {
    id: "kb-faq-4",
    category: "faq",
    title: "Can I pick up online orders here?",
    content: "Yes — bring your order confirmation and a valid ID to the pickup counter.",
  },
  {
    id: "kb-policy-1",
    category: "policies",
    title: "Cancellation policy",
    content: "Appointments can be cancelled or rescheduled free of charge up to 2 hours in advance.",
  },
  {
    id: "kb-ai-rules",
    category: "ai-rules",
    title: "What the AI is allowed to do",
    content: "Answer questions using approved knowledge only. Book, reschedule and cancel appointments. Check simulated inventory. Never provide medical advice — always escalate.",
  },
];

// ---------------------------------------------------------------------------
// Bookings
// ---------------------------------------------------------------------------

export const initialBookings: Booking[] = [
  {
    id: "bkg-1",
    isoDate: TODAY_ISO,
    time: "09:00",
    dateLabel: "Today",
    service: "TBE vaccination",
    customerName: "Anna Karlsson",
    status: "confirmed",
    createdBy: "ai",
  },
  {
    id: "bkg-2",
    isoDate: TODAY_ISO,
    time: "10:30",
    dateLabel: "Today",
    service: "Blood pressure consultation",
    customerName: "Erik Johansson",
    status: "confirmed",
    createdBy: "staff",
  },
  {
    id: "bkg-3",
    isoDate: TODAY_ISO,
    time: "13:30",
    dateLabel: "Today",
    service: "COVID-19 vaccination",
    customerName: "Sara Lind",
    status: "confirmed",
    createdBy: "ai",
  },
  {
    id: "bkg-4",
    isoDate: TODAY_ISO,
    time: "15:30",
    dateLabel: "Today",
    service: "TBE vaccination",
    customerName: "Johan Berg",
    status: "confirmed",
    createdBy: "ai",
  },
  {
    id: "bkg-5",
    isoDate: isoOf(addDays(1)),
    time: "10:00",
    dateLabel: labelOf(1),
    service: "Pharmacist consultation",
    customerName: "Emma Nilsson",
    status: "confirmed",
    createdBy: "staff",
  },
  {
    id: "bkg-6",
    isoDate: isoOf(addDays(1)),
    time: "13:30",
    dateLabel: labelOf(1),
    service: "Seasonal flu vaccination",
    customerName: "Lars Pettersson",
    status: "confirmed",
    createdBy: "ai",
  },
  {
    id: "bkg-7",
    isoDate: isoOf(addDays(2)),
    time: "11:00",
    dateLabel: labelOf(2),
    service: "TBE vaccination",
    customerName: "Maria Andersson",
    status: "confirmed",
    createdBy: "ai",
  },
];

export const initialBookingActivity: BookingActivityStats = {
  bookedByAI: 87,
  rescheduledByAI: 14,
  cancelledByAI: 8,
};

// ---------------------------------------------------------------------------
// Conversations (support inbox)
// ---------------------------------------------------------------------------

function msg(
  sender: ChatMessage["sender"],
  text: string,
  time: string,
  extra: Partial<ChatMessage> = {}
): ChatMessage {
  return {
    id: `m-${Math.random().toString(36).slice(2)}`,
    sender,
    kind: extra.kind ?? "text",
    text,
    timestamp: time,
    ...extra,
  };
}

export const initialConversations: Conversation[] = [
  {
    id: "conv-anna",
    customerName: "Anna Karlsson",
    initials: "AK",
    preview: "Do you have TBE vaccination times available...",
    time: "10:32",
    status: "resolved",
    priority: "normal",
    messages: [
      msg("customer", "Hi! I want to book a TBE vaccination.", "10:28"),
      msg("ai", "Absolutely, I can help with that. Let me check what's available at Apotek Nord in Jönköping.", "10:28"),
      msg("ai", "Checking available appointments…", "10:29", { kind: "activity" }),
      msg("ai", "I found the following available times:", "10:29", {
        kind: "slots",
        slots: [
          { id: "s1", dayLabel: "Today", label: "Today · 15:30", time: "15:30", isoDate: TODAY_ISO },
          { id: "s2", dayLabel: "Tomorrow", label: "Tomorrow · 10:00", time: "10:00", isoDate: isoOf(addDays(1)) },
          { id: "s3", dayLabel: "Tomorrow", label: "Tomorrow · 13:30", time: "13:30", isoDate: isoOf(addDays(1)) },
        ],
      }),
      msg("customer", "Thursday at 15:30 works great.", "10:31"),
      msg("ai", "Creating booking…", "10:31", { kind: "activity" }),
      msg("ai", "You're booked for Thursday at 15:30 for a TBE vaccination at Apotek Nord. A confirmation has been added to your account.", "10:32", { kind: "booking-confirmation" }),
    ],
  },
  {
    id: "conv-erik",
    customerName: "Erik Johansson",
    initials: "EJ",
    preview: "My order has not arrived...",
    time: "10:18",
    status: "ai-handling",
    priority: "normal",
    messages: [
      msg("customer", "Hi, my order hasn't arrived yet. Can you check what's going on?", "10:15"),
      msg("ai", "Of course — let me look that up for you.", "10:15"),
      msg("ai", "Looking up your order…", "10:16", { kind: "activity" }),
      msg("ai", "I found your most recent order.", "10:16", {
        kind: "order-status",
        data: { orderNumber: "PF-10482", status: "Ready for pickup", eta: "Available at the pickup counter now" },
      }),
      msg("customer", "Oh great, so it's already here? I'll come by today.", "10:18"),
    ],
  },
  {
    id: "conv-sara",
    customerName: "Sara Lind",
    initials: "SL",
    preview: "Can I combine these medications...",
    time: "09:57",
    status: "pharmacist-needed",
    priority: "high",
    messages: [
      msg("customer", "I take blood pressure medication. Can I combine it with Ipren for my headache?", "09:55"),
      msg("ai", "This question may require a pharmacist's assessment. I don't want to guess or give you unsafe advice about combining medications.", "09:56", { kind: "text" }),
      msg("ai", "Handing over to pharmacy staff…", "09:56", { kind: "handoff", data: { eta: "2-5 minutes" } }),
      msg("system", "Sara is now waiting for a pharmacist.", "09:57"),
    ],
  },
  {
    id: "conv-johan",
    customerName: "Johan Berg",
    initials: "JB",
    preview: "Can I move my vaccination to later today?",
    time: "08:41",
    status: "resolved",
    priority: "normal",
    messages: [
      msg("customer", "Can I move my TBE vaccination to later today?", "08:39"),
      msg("ai", "Checking your booking…", "08:40", { kind: "activity" }),
      msg("ai", "I've rescheduled your TBE vaccination to today at 15:30. See you then!", "08:41", { kind: "booking-confirmation" }),
    ],
  },
  {
    id: "conv-emma",
    customerName: "Emma Nilsson",
    initials: "EN",
    preview: "What payment methods do you accept?",
    time: "08:12",
    status: "resolved",
    priority: "normal",
    messages: [
      msg("customer", "What payment methods do you accept in store?", "08:12"),
      msg("ai", "We accept card, Swish, and pharmacy gift cards. Cash isn't accepted. Anything else I can help with?", "08:12"),
    ],
  },
  {
    id: "conv-lars",
    customerName: "Lars Pettersson",
    initials: "LP",
    preview: "Is Magnesium 200 mg in stock?",
    time: "07:58",
    status: "resolved",
    priority: "normal",
    messages: [
      msg("customer", "Do you have Magnesium 200 mg in stock?", "07:58"),
      msg("ai", "Checking pharmacy inventory…", "07:58", { kind: "activity" }),
      msg("ai", "Yes, Apotek Nord currently has 21 packages of Magnesium 200 mg in stock according to the latest inventory data.", "07:58", { kind: "inventory-result" }),
    ],
  },
];

// ---------------------------------------------------------------------------
// Recent AI activity feed (dashboard)
// ---------------------------------------------------------------------------

export const initialActivity: ActivityItem[] = [
  {
    id: "act-1",
    time: "09:42",
    type: "resolved",
    title: "AI resolved customer question",
    detail: '"Are you open on Sunday?"',
  },
  {
    id: "act-2",
    time: "09:37",
    type: "booking",
    title: "Booking created",
    detail: "TBE vaccination — Thursday 15:30",
  },
  {
    id: "act-3",
    time: "09:31",
    type: "escalation",
    title: "Escalated to pharmacist",
    detail: "Medication question",
  },
  {
    id: "act-4",
    time: "09:24",
    type: "inventory",
    title: "Inventory question resolved",
    detail: '"Ipren 400 mg"',
  },
];

export const initialStats: DashboardStats = {
  customerRequests: 2481,
  resolvedByAI: 1827,
  humanHandoffs: 654,
};

export const weeklyActivity = [
  { day: "Mon", value: 282 },
  { day: "Tue", value: 319 },
  { day: "Wed", value: 341 },
  { day: "Thu", value: 355 },
  { day: "Fri", value: 402 },
  { day: "Sat", value: 421 },
  { day: "Sun", value: 361 },
];

export const resolutionRateTrend = [
  { day: "Mon", rate: 68.2 },
  { day: "Tue", rate: 69.4 },
  { day: "Wed", rate: 71.0 },
  { day: "Thu", rate: 72.1 },
  { day: "Fri", rate: 74.6 },
  { day: "Sat", rate: 75.3 },
  { day: "Sun", rate: 73.6 },
];

export const handoffReasons = [
  { label: "Medication questions", value: 62 },
  { label: "Complex order issues", value: 21 },
  { label: "Customer requested human", value: 17 },
];

// escalationRate is a simulated aggregate — the share of that category's
// historical volume that ended up needing a pharmacist. "General questions"
// is deliberately the highest: that's where ambiguous or medical-adjacent
// asks land before triage, consistent with "medication questions" being the
// largest handoff reason above.
export const requestBreakdown: RequestCategoryStat[] = [
  { key: "opening-hours", label: "Opening hours", value: 28, escalationRate: 0 },
  { key: "bookings", label: "Bookings", value: 22, escalationRate: 2 },
  { key: "order-status", label: "Order status", value: 17, escalationRate: 4 },
  { key: "product-availability", label: "Product availability", value: 14, escalationRate: 1 },
  { key: "general-questions", label: "General questions", value: 11, escalationRate: 34 },
  { key: "other", label: "Other", value: 8, escalationRate: 12 },
];

export const SAFETY_RULES = [
  "Diagnose medical conditions",
  "Provide personalized medical advice",
  "Recommend prescription medication changes",
  "Replace a pharmacist",
  "Handle real patient data in this demo",
];

export const PHARMACY_PROFILE = {
  name: "Apotek Nord",
  city: "Jönköping",
  address: "Kyrkogatan 12, 553 16 Jönköping",
  phone: "036-100 200",
  hours: {
    weekday: "08:00–19:00",
    saturday: "09:00–16:00",
    sunday: "10:00–15:00",
  },
};
