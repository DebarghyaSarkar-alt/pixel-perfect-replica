import { describe, expect, it } from "vitest";

import {
  createAuditEntry,
  getDashboardMetrics,
  INITIAL_DEMO_STATE,
  isTicketResolved,
  REFUND_TICKETS,
} from "@/lib/trustdesk-demo";

describe("TrustDesk human-review safeguards", () => {
  it("keeps confidence unavailable when policy sources conflict or purchase proof is missing", () => {
    expect(REFUND_TICKETS.find((ticket) => ticket.id === "refund-1088")?.confidence).toBeNull();
    expect(REFUND_TICKETS.find((ticket) => ticket.id === "refund-1116")?.confidence).toBeNull();
  });

  it("does not treat a documentation request or human-review handoff as a final eligibility decision", () => {
    const request = createAuditEntry({ ticketId: "refund-1116", finalDecision: "Documentation requested", actionType: "documentation-requested" });
    const handoff = createAuditEntry({ ticketId: "refund-1088", finalDecision: "Sent for human review", actionType: "human-review" });
    expect(isTicketResolved("refund-1116", [request])).toBe(false);
    expect(isTicketResolved("refund-1088", [handoff])).toBe(false);
  });

  it("requires a reason to override and records the reviewed evidence", () => {
    expect(() => createAuditEntry({ ticketId: "refund-1088", finalDecision: "Approved", actionType: "override" })).toThrow("A reason is required");
    const entry = createAuditEntry({ ticketId: "refund-1088", finalDecision: "Approved", actionType: "override", reason: "The legacy policy applies to this purchase." });
    expect(entry.reason).toBe("The legacy policy applies to this purchase.");
    expect(entry.evidenceReviewed.some((evidence) => evidence.includes("Refund Policy v2.1"))).toBe(true);
  });

  it("never issues a refund automatically when a human decision is recorded", () => {
    const approved = createAuditEntry({ ticketId: "refund-1042", finalDecision: "Approved", actionType: "decision" });
    expect(approved.refundIssued).toBe(false);
  });

  it("updates dashboard review, approval, and override counts from recorded decisions", () => {
    const approval = createAuditEntry({ ticketId: "refund-1042", finalDecision: "Approved", actionType: "decision" });
    const override = createAuditEntry({ ticketId: "refund-1088", finalDecision: "Rejected", actionType: "override", reason: "The current demo policy is the applicable version." });
    expect(getDashboardMetrics(INITIAL_DEMO_STATE)).toEqual({ reviewed: 0, pending: 2, approved: 0, overridden: 0 });
    expect(getDashboardMetrics({ auditEntries: [approval, override], onboardingComplete: true })).toEqual({ reviewed: 2, pending: 1, approved: 1, overridden: 1 });
  });
});