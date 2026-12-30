export type TicketId = "refund-1042" | "refund-1088" | "refund-1116";
export type AuditActionType = "decision" | "override" | "documentation-requested" | "human-review";

export interface EvidenceItem {
  label: string;
  detail: string;
  source: string;
  status: "verified" | "conflict" | "missing" | "reference";
}

export interface RefundTicket {
  id: TicketId;
  customer: string;
  initials: string;
  amount: number;
  purchaseDate: string | null;
  daysSincePurchase: number | null;
  invoice: "Verified" | "Missing";
  recommendation: string;
  summary: string;
  confidence: number | null;
  confidenceLabel: "High confidence" | "Low confidence";
  policyLabel: string;
  evidence: EvidenceItem[];
  whatWeKnow?: string[];
  whatIsMissing?: string[];
  conflict?: boolean;
}

export interface AuditEntry {
  id: string;
  ticketId: TicketId;
  customer: string;
  previousRecommendation: string;
  finalDecision: string;
  reason: string | null;
  timestamp: string;
  evidenceReviewed: string[];
  actionType: AuditActionType;
  refundIssued: false;
}

export interface DemoState {
  auditEntries: AuditEntry[];
  onboardingComplete: boolean;
}

export const STORAGE_KEY = "trustdesk-ai-demo-v1";

export const REFUND_TICKETS: RefundTicket[] = [
  {
    id: "refund-1042",
    customer: "Aarav Sharma",
    initials: "AS",
    amount: 2500,
    purchaseDate: "12 December 2026",
    daysSincePurchase: 12,
    invoice: "Verified",
    recommendation: "Eligible for refund",
    summary: "The verified purchase falls within the current 30-day refund window.",
    confidence: 94,
    confidenceLabel: "High confidence",
    policyLabel: "Refund Policy v2.1",
    evidence: [
      { label: "Invoice", detail: "Invoice INV-8821 verified", source: "Demo order record · INV-8821", status: "verified" },
      { label: "Purchase date", detail: "12 December 2026 · 12 days ago", source: "Demo order record · ORD-8821", status: "verified" },
      { label: "Refund window", detail: "Refunds allowed within 30 days", source: "Demo source · Refund Policy v2.1", status: "reference" },
    ],
  },
  {
    id: "refund-1088",
    customer: "Riya Mehta",
    initials: "RM",
    amount: 3200,
    purchaseDate: "15 November 2026",
    daysSincePurchase: 45,
    invoice: "Verified",
    recommendation: "Cannot determine eligibility",
    summary: "Two available policy versions define different refund windows.",
    confidence: null,
    confidenceLabel: "Low confidence",
    policyLabel: "Conflicting policy sources",
    conflict: true,
    evidence: [
      { label: "Current policy", detail: "Refunds allowed within 30 days", source: "Demo source · Refund Policy v2.1", status: "conflict" },
      { label: "Older internal policy", detail: "Refunds allowed within 60 days", source: "Demo source · Internal Policy v1.4", status: "conflict" },
      { label: "Purchase age", detail: "45 days since purchase", source: "Demo order record · ORD-9144", status: "verified" },
    ],
  },
  {
    id: "refund-1116",
    customer: "Kabir Das",
    initials: "KD",
    amount: 4500,
    purchaseDate: null,
    daysSincePurchase: null,
    invoice: "Missing",
    recommendation: "Insufficient evidence to determine eligibility",
    summary: "A purchase date and proof of purchase are not available in this sample case.",
    confidence: null,
    confidenceLabel: "Low confidence",
    policyLabel: "Purchase verification needed",
    evidence: [
      { label: "Customer request", detail: "₹4,500 refund requested", source: "Demo support ticket · TKT-1116", status: "verified" },
      { label: "Purchase date", detail: "Not provided or verified", source: "No demo source available", status: "missing" },
      { label: "Invoice", detail: "Original invoice not available", source: "No demo source available", status: "missing" },
      { label: "Refund policy", detail: "Applicable policy cannot be confirmed until the purchase is identified", source: "Demo source · Policy review pending", status: "reference" },
    ],
    whatWeKnow: [
      "Customer has requested ₹4,500.",
      "Customer claims the purchase was recent.",
      "Original invoice is not available.",
    ],
    whatIsMissing: [
      "Verified purchase date",
      "Order or transaction reference",
      "Proof of purchase",
      "Applicable refund policy",
    ],
  },
];

export const INITIAL_DEMO_STATE: DemoState = {
  auditEntries: [],
  onboardingComplete: false,
};

export function getTicket(ticketId: string): RefundTicket | undefined {
  return REFUND_TICKETS.find((ticket) => ticket.id === ticketId);
}

export function getLatestDecision(ticketId: TicketId, entries: AuditEntry[]): AuditEntry | undefined {
  return [...entries].reverse().find(
    (entry) => entry.ticketId === ticketId && (entry.actionType === "decision" || entry.actionType === "override"),
  );
}

export function isTicketResolved(ticketId: TicketId, entries: AuditEntry[]): boolean {
  return getLatestDecision(ticketId, entries) !== undefined;
}

export function getDashboardMetrics(state: DemoState) {
  const decidedTicketIds = new Set(
    state.auditEntries
      .filter((entry) => entry.actionType === "decision" || entry.actionType === "override")
      .map((entry) => entry.ticketId),
  );
  const approvedTicketIds = new Set(
    REFUND_TICKETS.filter((ticket) => {
      const decision = getLatestDecision(ticket.id, state.auditEntries);
      return decision?.finalDecision.toLowerCase().startsWith("approved") ?? false;
    }).map((ticket) => ticket.id),
  );
  const pendingHumanReviews = REFUND_TICKETS.filter(
    (ticket) => ticket.id !== "refund-1042" && !isTicketResolved(ticket.id, state.auditEntries),
  ).length;

  return {
    reviewed: decidedTicketIds.size,
    pending: pendingHumanReviews,
    approved: approvedTicketIds.size,
    overridden: state.auditEntries.filter((entry) => entry.actionType === "override").length,
  };
}

export interface CreateAuditEntryInput {
  ticketId: TicketId;
  finalDecision: string;
  actionType: AuditActionType;
  reason?: string;
  timestamp?: string;
}

export function createAuditEntry(input: CreateAuditEntryInput): AuditEntry {
  const ticket = getTicket(input.ticketId);
  if (!ticket) throw new Error("This demo ticket could not be found.");

  const reason = input.reason?.trim() || null;
  if (input.actionType === "override" && !reason) {
    throw new Error("A reason is required to override the AI recommendation.");
  }

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    ticketId: input.ticketId,
    customer: ticket.customer,
    previousRecommendation: ticket.recommendation,
    finalDecision: input.finalDecision,
    reason,
    timestamp: input.timestamp ?? new Date().toISOString(),
    evidenceReviewed: ticket.evidence.map((item) => `${item.label}: ${item.detail} (${item.source})`),
    actionType: input.actionType,
    refundIssued: false,
  };
}

export function isDemoState(value: unknown): value is DemoState {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return Array.isArray(candidate["auditEntries"]) && typeof candidate["onboardingComplete"] === "boolean";
}

export function readDemoState(): DemoState {
  if (typeof window === "undefined") return INITIAL_DEMO_STATE;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return INITIAL_DEMO_STATE;
    const parsed: unknown = JSON.parse(stored);
    return isDemoState(parsed) ? parsed : INITIAL_DEMO_STATE;
  } catch {
    return INITIAL_DEMO_STATE;
  }
}