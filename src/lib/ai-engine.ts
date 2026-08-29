import { PHARMACY_PROFILE } from "./mock-data";
import type { Product, RequestCategory, SlotOption } from "./types";
import { todayWeekdayLabel, makeId, toLocalIso } from "./utils";

export type Intent =
  | "handoff-request"
  | "medical"
  | "booking"
  | "inventory"
  | "order"
  | "hours"
  | "unknown";

const HANDOFF_REQUEST =
  /\b(speak to|talk to|connect me with|get me|transfer me to)\b.{0,20}\b(pharmacist|human|person|staff)\b/i;

// Deliberately NOT negation-scoped: erring toward escalating a medical
// question is the safe direction, so this must stay maximally sensitive
// even at the cost of the occasional false positive.
const MEDICAL =
  /\b(combine|interact|drug interaction|side ?effect|overdose|too much medic|pregnant|breastfeed|allergic to|diagnos|is (it|this) safe|what dose|which dose|how much should i (give|take)|safe dose|prescription change|stop taking|my (child|kid|baby|son|daughter|toddler)\b.*(fever|dose|sick|medicine))\b/i;

const MEDICAL_TAKE_WITH =
  /\btake\b[\s\S]{0,25}\bwith\b[\s\S]{0,20}(medic|other pills?|prescription)/i;

const BOOKING =
  /\b(book|appointment|vaccin|tbe|covid[- ]?19?|flu shot|flu vaccin|schedule|reschedul|blood pressure)\b/i;

const ORDER =
  /\b(order|package|parcel|delivery|shipment|arrived|pickup|pick up|track(ing)?)\b/i;

// Not negation-scoped: asking about hours never triggers a fabricated claim
// or an unwanted action, so there's nothing unsafe about over-answering it.
const HOURS =
  /\b(open|opening|hour|close|closing|sunday|saturday|monday|tuesday|wednesday|thursday|friday|weekend)\b/i;

const INVENTORY_GENERIC =
  /\b(do you have|in stock|stock of|carry|got any)\b/i;

// Cues that flip the meaning of whatever trigger word follows them — "I
// don't want to book" should not start a booking, "I never got my order"
// should not fabricate an order status. Scoped to the intents where acting
// on a false positive would mean stating something untrue or doing
// something unwanted, never applied to MEDICAL (see above).
const NEGATION_CUE =
  /\b(don'?t|doesn'?t|didn'?t|won'?t|wouldn'?t|can'?t|cannot|never|not interested|not looking|no need|nvm|forget it|no thanks)\b/i;

const NEGATION_WINDOW = 24;

// True if `pattern` matches somewhere in `lower` that ISN'T immediately
// preceded by a negation cue. A trigger word can appear more than once, so
// this scans every occurrence rather than just the first.
function hasUnnegatedMatch(pattern: RegExp, lower: string): boolean {
  const flagsWithGlobal = pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`;
  const re = new RegExp(pattern.source, flagsWithGlobal);
  let match: RegExpExecArray | null;
  while ((match = re.exec(lower)) !== null) {
    const windowStart = Math.max(0, match.index - NEGATION_WINDOW);
    const precedingText = lower.slice(windowStart, match.index);
    if (!NEGATION_CUE.test(precedingText)) return true;
    if (match.index === re.lastIndex) re.lastIndex += 1; // guard against zero-length matches
  }
  return false;
}

function isNegatedAt(lower: string, matchIndex: number): boolean {
  const windowStart = Math.max(0, matchIndex - NEGATION_WINDOW);
  return NEGATION_CUE.test(lower.slice(windowStart, matchIndex));
}

// Signals that the customer is reacting to something the AI just said or
// assumed, rather than making a new request — e.g. "who said I wanted
// that?". Checked before intent classification runs at all, so a keyword
// that happens to appear inside the pushback (like a product or service
// name) can never be re-matched into a confident, repeated action.
const SELF_REFERENTIAL_PUSHBACK =
  /\b(who said|i (didn'?t|never|did not) say|why (would|do) you (think|say|assume)|what makes you think|no,? i (didn'?t|never|don'?t)|that'?s not what i (said|asked|meant)|i didn'?t (ask|mean) (that|for that)|you'?re (wrong|mistaken))\b/i;

export function isSelfReferentialPushback(raw: string): boolean {
  return SELF_REFERENTIAL_PUSHBACK.test(raw.toLowerCase());
}

export function classifyIntent(raw: string, products: Product[]): { intent: Intent; product?: Product } {
  const lower = raw.toLowerCase();

  if (hasUnnegatedMatch(HANDOFF_REQUEST, lower)) {
    return { intent: "handoff-request" };
  }
  if (MEDICAL.test(lower) || MEDICAL_TAKE_WITH.test(lower)) {
    return { intent: "medical" };
  }
  if (hasUnnegatedMatch(BOOKING, lower)) {
    return { intent: "booking" };
  }

  const productMatch = findProduct(lower, products);
  if (productMatch) {
    const matchIndex = lower.indexOf(productMatch.matchedText);
    if (!isNegatedAt(lower, matchIndex)) {
      return { intent: "inventory", product: productMatch.product };
    }
  } else if (hasUnnegatedMatch(INVENTORY_GENERIC, lower)) {
    return { intent: "inventory" };
  }

  if (hasUnnegatedMatch(ORDER, lower)) {
    return { intent: "order" };
  }
  if (HOURS.test(lower)) {
    return { intent: "hours" };
  }
  return { intent: "unknown" };
}

// Maps a single customer message onto the same topic buckets shown in the
// "Most common customer requests" breakdown, by reusing the live intent
// classifier — so the analytics drill-down reflects the exact same logic
// that actually drives the chat, rather than a second, separately
// maintained categorization scheme that could quietly drift out of sync.
export function categorizeRequest(raw: string, products: Product[]): RequestCategory {
  const { intent } = classifyIntent(raw, products);
  switch (intent) {
    case "hours":
      return "opening-hours";
    case "booking":
      return "bookings";
    case "order":
      return "order-status";
    case "inventory":
      return "product-availability";
    case "medical":
    case "handoff-request":
      return "general-questions";
    default:
      return "other";
  }
}

export function findProduct(lower: string, products: Product[]): { product: Product; matchedText: string } | undefined {
  let best: { product: Product; matchedText: string } | undefined;
  let bestLen = 0;
  for (const product of products) {
    const candidates = [product.name.toLowerCase(), ...product.aliases.map((a) => a.toLowerCase())];
    for (const c of candidates) {
      if (lower.includes(c) && c.length > bestLen) {
        best = { product, matchedText: c };
        bestLen = c.length;
      }
    }
  }
  return best;
}

export function buildHoursAnswer(raw: string): string {
  const lower = raw.toLowerCase();
  const { hours } = PHARMACY_PROFILE;

  if (/sunday/.test(lower)) {
    return `We're open on Sundays from ${hours.sunday}.`;
  }
  if (/saturday/.test(lower)) {
    return `We're open on Saturdays from ${hours.saturday}.`;
  }
  if (/monday|tuesday|wednesday|thursday|friday|weekday/.test(lower)) {
    return `On weekdays Apotek Nord is open ${hours.weekday}.`;
  }

  const weekday = todayWeekdayLabel();
  const todayHours =
    weekday === "Sunday" ? hours.sunday : weekday === "Saturday" ? hours.saturday : hours.weekday;

  return `Today (${weekday}) Apotek Nord is open ${todayHours}. Our full hours are Mon–Fri ${hours.weekday}, Sat ${hours.saturday}, Sun ${hours.sunday}.`;
}

export const VACCINE_SERVICES = ["TBE vaccination", "COVID-19 vaccination", "Seasonal flu vaccination"];
export const OTHER_BOOKABLE_SERVICES = ["Blood pressure consultation", "Pharmacist consultation"];

export const TALK_TO_PHARMACIST_OPTION = "Talk to a pharmacist instead";

// Only returns a service when the message names one explicitly — never guesses
// a default, since silently assuming "TBE" for any vague vaccination request
// is exactly the kind of overconfident behavior this product should avoid.
export function detectService(raw: string): string | null {
  const lower = raw.toLowerCase();
  if (/covid/.test(lower)) return "COVID-19 vaccination";
  if (/flu/.test(lower)) return "Seasonal flu vaccination";
  if (/\btbe\b|tick.?borne|fästing|tbe-vaccin/.test(lower)) return "TBE vaccination";
  if (/blood pressure/.test(lower)) return "Blood pressure consultation";
  if (/consult/.test(lower)) return "Pharmacist consultation";
  return null;
}

const INDIFFERENT_TO_SERVICE =
  /\b(any|either|doesn'?t matter|don'?t mind|you (choose|pick|decide)|whatever|first (one|available)|no preference|surprise me)\b/i;

// Used only while we're actively waiting for the customer to answer "which
// vaccination?". Also accepts indifference ("whatever's available").
// SELF_REFERENTIAL_PUSHBACK no longer needs checking here — the caller
// checks it before this function is ever reached, for every intent, not
// just this one.
export function detectServiceFromClarification(raw: string): string | null {
  const lower = raw.toLowerCase();
  const explicit = detectService(raw);
  if (explicit) return explicit;
  if (INDIFFERENT_TO_SERVICE.test(lower)) return "TBE vaccination";
  return null;
}

// What to ask, and which options to offer, when a booking request doesn't
// name a specific service. If the customer already said "vaccination" we
// only need to narrow down which one; otherwise offer the full menu.
export function bookingClarificationOptions(raw: string): { question: string; options: string[] } {
  if (/vaccin/i.test(raw)) {
    return { question: "Which vaccination would you like to book?", options: [...VACCINE_SERVICES] };
  }
  return {
    question: "Sure — what would you like to book?",
    options: [...VACCINE_SERVICES, ...OTHER_BOOKABLE_SERVICES],
  };
}

function isoOf(d: Date) {
  return toLocalIso(d);
}

export function generateSlots(): SlotOption[] {
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  return [
    { id: makeId("slot"), dayLabel: "Today", time: "15:30", label: "Today · 15:30", isoDate: isoOf(today) },
    { id: makeId("slot"), dayLabel: "Tomorrow", time: "10:00", label: "Tomorrow · 10:00", isoDate: isoOf(tomorrow) },
    { id: makeId("slot"), dayLabel: "Tomorrow", time: "13:30", label: "Tomorrow · 13:30", isoDate: isoOf(tomorrow) },
    { id: makeId("slot"), dayLabel: "Tomorrow", time: "16:00", label: "Tomorrow · 16:00", isoDate: isoOf(tomorrow) },
  ];
}

export function buildInventoryAnswer(product: Product | undefined): string {
  if (!product) {
    return "I couldn't find that exact product in our system. I can check things like Ipren 400 mg, Alvedon 500 mg, Magnesium 200 mg, La Roche-Posay Effaclar, Nikotinell patches, Loratadin or Vitamin D3 — or connect you with a pharmacist for anything else.";
  }
  if (product.stock <= 0) {
    return `${product.name} is currently out of stock at Apotek Nord. I can flag this for a pharmacist if you'd like a suggested alternative.`;
  }
  return `Yes, Apotek Nord currently has ${product.stock} packages of ${product.name} in stock according to the latest inventory data.`;
}

export const MOCK_ORDER = {
  orderNumber: "PF-10482",
  status: "Ready for pickup",
  detail: "Available at the pickup counter now — just bring your order confirmation and ID.",
};

export const MEDICAL_REFUSAL_TEXT =
  "This question may require a pharmacist's assessment. I don't want to guess or give you unsafe advice.";

export const UNKNOWN_FALLBACK_TEXT =
  "I'm not sure I can safely handle that myself. I can connect you with a pharmacist or help you with bookings, opening hours, products and orders.";

export const MISUNDERSTANDING_FALLBACK_TEXT =
  "Sorry — I may have misunderstood. Could you tell me a bit more about what you're looking for, or would you like to speak with a pharmacist?";

export const GREETING_TEXT =
  "Hi! I'm PharmaFlow, Apotek Nord's AI assistant. I can help with bookings, opening hours, products, orders and general questions. For medical questions, I'll connect you with a pharmacist.";

export const SUGGESTED_PROMPTS = [
  "When are you open today?",
  "I want to book a vaccination",
  "Do you have Ipren 400 mg?",
  "Where is my order?",
  "I need to speak to a pharmacist",
];
