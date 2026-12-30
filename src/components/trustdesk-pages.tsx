import { useState } from "react";
import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Clock3,
  FileCheck2,
  FileClock,
  FileQuestion,
  FileSearch,
  FileText,
  Info,
  ListChecks,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
  UserRoundCheck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { DecisionDialog, type DecisionMode } from "@/components/decision-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useTrustdesk } from "@/lib/trustdesk-context";
import {
  getDashboardMetrics,
  getLatestDecision,
  getTicket,
  isTicketResolved,
  REFUND_TICKETS,
  type EvidenceItem,
  type RefundTicket,
} from "@/lib/trustdesk-demo";

const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

function amount(value: number) {
  return currency.format(value).replace("₹", "₹");
}

function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-3xl">
        {eyebrow && <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">{eyebrow}</p>}
        <h2 className="text-[26px] font-semibold leading-tight tracking-[-0.035em] text-foreground sm:text-[30px]">{title}</h2>
        <p className="mt-2 max-w-[720px] text-sm leading-6 text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  );
}

function TicketStatus({ ticket, entries }: { ticket: RefundTicket; entries: ReturnType<typeof useTrustdesk>["state"]["auditEntries"] }) {
  const decision = getLatestDecision(ticket.id, entries);
  if (decision) {
    const approved = decision.finalDecision.toLowerCase().startsWith("approved");
    return <span className={approved ? "status-pill status-success" : "status-pill status-danger"}>{decision.finalDecision}</span>;
  }
  if (ticket.conflict) return <span className="status-pill status-warning">Human review required</span>;
  if (ticket.invoice === "Missing") return <span className="status-pill status-info">Verification required</span>;
  return <span className="status-pill status-success">Recommendation ready</span>;
}

function CaseCard({ ticket, compact = false }: { ticket: RefundTicket; compact?: boolean }) {
  const { state } = useTrustdesk();
  return (
    <Link
      to="/refund-tickets/$ticketId"
      params={{ ticketId: ticket.id }}
      className="group block rounded-xl border border-border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-sm sm:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-foreground">{ticket.initials}</div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground group-hover:text-primary">{ticket.customer}</p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">Case {ticket.id.replace("refund-", "#")} · Refund request</p>
          </div>
        </div>
        <TicketStatus ticket={ticket} entries={state.auditEntries} />
      </div>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-border pt-3">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-muted-foreground">Requested refund</p>
          <p className="mt-1 text-[17px] font-semibold tracking-tight text-foreground">{amount(ticket.amount)}</p>
        </div>
        <div className="max-w-[56%] text-right">
          <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-muted-foreground">AI analysis</p>
          <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">{ticket.recommendation}</p>
        </div>
      </div>
      {!compact && <div className="mt-4 flex items-center justify-between text-[11px] font-medium text-primary">
        <span>Open case</span><ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      </div>}
    </Link>
  );
}

export function OverviewPage() {
  const { state } = useTrustdesk();
  const metrics = getDashboardMetrics(state);
  const metricCards = [
    { title: "Tickets reviewed", value: metrics.reviewed, sub: "Human decisions recorded", icon: FileCheck2, tone: "metric-blue" },
    { title: "Pending human reviews", value: metrics.pending, sub: "Cases awaiting a person", icon: Clock3, tone: "metric-amber" },
    { title: "Recommendations approved", value: metrics.approved, sub: "Final approvals by team lead", icon: CheckCircle2, tone: "metric-green" },
    { title: "AI recommendations overridden", value: metrics.overridden, sub: "Corrections recorded", icon: RotateCcw, tone: "metric-violet" },
  ];

  return (
    <>
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-info/20 bg-info-soft px-5 py-5 sm:px-6">
        <div className="flex min-w-0 items-start gap-3">
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-card text-info-foreground shadow-xs"><ShieldCheck className="size-[18px]" aria-hidden="true" /></span>
          <div>
            <p className="text-sm font-semibold text-info-foreground">Evidence before action. Humans make the call.</p>
            <p className="mt-1 max-w-[650px] text-xs leading-5 text-info-foreground/80">TrustDesk AI surfaces the sources and uncertainty behind each recommendation. This prototype uses simulated analysis and sample data only.</p>
          </div>
        </div>
        <Button asChild size="sm" className="shrink-0">
          <Link to="/refund-tickets">Explore refund cases <ArrowRight className="size-3.5" aria-hidden="true" /></Link>
        </Button>
      </div>

      <SectionHeading
        eyebrow="Team overview"
        title="A clearer view of every refund decision."
        description="Review the evidence, spot uncertainty early, and keep final decisions in human hands."
      />

      <div className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metricCards.map((metric) => (
          <div key={metric.title} className="rounded-xl border border-border bg-card p-4 shadow-xs sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-medium text-muted-foreground">{metric.title}</p>
              <span className={`metric-icon ${metric.tone}`}><metric.icon className="size-[17px]" aria-hidden="true" /></span>
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <p className="text-[30px] font-semibold leading-none tracking-[-0.05em] text-foreground">{metric.value}</p>
              <span className="text-[10px] text-muted-foreground">of 3 samples</span>
            </div>
            <p className="mt-2 text-[10px] text-muted-foreground">{metric.sub}</p>
          </div>
        ))}
      </div>

      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">Queue snapshot</p>
          <h3 className="mt-1 text-lg font-semibold tracking-tight text-foreground">Recent Refund Cases</h3>
        </div>
        <Button asChild variant="ghost" size="sm" className="text-primary">
          <Link to="/refund-tickets">View all tickets <ArrowRight className="size-3.5" aria-hidden="true" /></Link>
        </Button>
      </div>
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        {REFUND_TICKETS.map((ticket) => <CaseCard key={ticket.id} ticket={ticket} />)}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-[1.4fr_1fr]">
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2"><span className="flex size-8 items-center justify-center rounded-lg bg-success-soft text-success-foreground"><ShieldCheck className="size-4" aria-hidden="true" /></span><h3 className="text-sm font-semibold text-foreground">Built for trustworthy reviews</h3></div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              ["Evidence is visible", "Recommendations cite clearly labeled demo sources."],
              ["Uncertainty stays honest", "Conflicts and missing information are never hidden."],
              ["People stay in control", "No refund is issued without a human decision."],
            ].map(([title, detail]) => <div key={title} className="rounded-lg bg-muted/55 p-3"><p className="text-xs font-semibold text-foreground">{title}</p><p className="mt-1 text-[11px] leading-5 text-muted-foreground">{detail}</p></div>)}
          </div>
        </div>
        <Link to="/review-queue" className="group flex items-center justify-between gap-4 rounded-xl border border-warning/25 bg-warning-soft p-5 transition-colors hover:border-warning/40">
          <span className="flex items-start gap-3"><span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-card text-warning-foreground"><UserRoundCheck className="size-4" aria-hidden="true" /></span><span><span className="block text-sm font-semibold text-warning-foreground">Your review queue</span><span className="mt-1 block text-xs leading-5 text-warning-foreground/80">{metrics.pending} cases need a human review before a decision.</span></span></span>
          <ArrowRight className="size-4 shrink-0 text-warning-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      </div>
    </>
  );
}

export function TicketListPage() {
  const { state } = useTrustdesk();
  return (
    <>
      <SectionHeading eyebrow="Refund operations" title="Refund tickets" description="Open a case to inspect its recommendation, evidence, and available human-review actions." action={<span className="status-pill status-neutral">3 sample tickets</span>} />
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {REFUND_TICKETS.map((ticket) => <CaseCard key={ticket.id} ticket={ticket} compact />)}
      </div>
      <div className="rounded-xl border border-info/20 bg-info-soft p-4 text-xs leading-5 text-info-foreground"><span className="font-semibold">Prototype notice:</span> these sample records and AI responses are simulated. No live company systems or refund services are connected.</div>
      <span className="sr-only">{state.auditEntries.length} audit actions saved in this browser</span>
    </>
  );
}

function EvidenceRow({ item }: { item: EvidenceItem }) {
  const icon = item.status === "verified" ? CheckCircle2 : item.status === "conflict" ? TriangleAlert : item.status === "missing" ? FileQuestion : FileText;
  const style = item.status === "verified" ? "evidence-verified" : item.status === "conflict" ? "evidence-conflict" : item.status === "missing" ? "evidence-missing" : "evidence-reference";
  const EvidenceIcon = icon;
  return (
    <div className="flex items-start gap-3 rounded-lg border border-border bg-card p-3">
      <span className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md ${style}`}><EvidenceIcon className="size-3.5" aria-hidden="true" /></span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-1"><p className="text-xs font-semibold text-foreground">{item.label}</p><span className="text-[10px] font-medium text-muted-foreground">{item.status === "verified" ? "Verified" : item.status === "conflict" ? "Conflicting source" : item.status === "missing" ? "Missing" : "Demo reference"}</span></div>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">{item.detail}</p>
        <p className="mt-1 text-[10px] leading-4 text-muted-foreground">Source: {item.source}</p>
      </div>
    </div>
  );
}

function ConflictSources() {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      <div className="rounded-xl border border-danger/30 bg-danger-soft/60 p-4">
        <div className="flex items-center justify-between gap-2"><p className="text-xs font-semibold text-danger-foreground">Current Refund Policy <span className="font-medium">v2.1</span></p><span className="status-pill status-danger">Current</span></div>
        <p className="mt-4 text-[10px] font-medium uppercase tracking-[0.1em] text-danger-foreground/75">Refund window</p>
        <p className="mt-1 text-2xl font-semibold tracking-tight text-danger-foreground">30 days</p>
        <p className="mt-2 text-[11px] leading-5 text-danger-foreground/80">“Refund requests are accepted within 30 days of purchase.”</p>
        <p className="mt-3 border-t border-danger/20 pt-2 text-[10px] text-danger-foreground/75">Demo source · Current Refund Policy v2.1</p>
      </div>
      <div className="rounded-xl border border-warning/35 bg-warning-soft/70 p-4">
        <div className="flex items-center justify-between gap-2"><p className="text-xs font-semibold text-warning-foreground">Older Internal Policy <span className="font-medium">v1.4</span></p><span className="status-pill status-warning">Older version</span></div>
        <p className="mt-4 text-[10px] font-medium uppercase tracking-[0.1em] text-warning-foreground/75">Refund window</p>
        <p className="mt-1 text-2xl font-semibold tracking-tight text-warning-foreground">60 days</p>
        <p className="mt-2 text-[11px] leading-5 text-warning-foreground/80">“Refund requests are accepted within 60 days of purchase.”</p>
        <p className="mt-3 border-t border-warning/25 pt-2 text-[10px] text-warning-foreground/75">Demo source · Internal Policy v1.4</p>
      </div>
    </div>
  );
}

function InternalSearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
      <DialogContent className="rounded-2xl sm:max-w-[480px]">
        <DialogHeader>
          <div className="mb-1 flex size-10 items-center justify-center rounded-xl bg-info-soft text-info-foreground"><FileSearch className="size-5" aria-hidden="true" /></div>
          <DialogTitle>Search internal records</DialogTitle>
          <DialogDescription className="leading-6">This prototype does not connect to live company systems. The sample case does not include an order reference to search.</DialogDescription>
        </DialogHeader>
        <div className="rounded-lg border border-warning/25 bg-warning-soft p-4 text-xs leading-5 text-warning-foreground">No matching record is available in this demo. Missing documentation does not mean the customer is ineligible; verify the purchase before deciding.</div>
        <DialogFooter><Button onClick={onClose}>Got it</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function TicketDetailPage({ ticketId }: { ticketId: string }) {
  const ticket = getTicket(ticketId);
  const { state, recordAction } = useTrustdesk();
  const [evidenceOpen, setEvidenceOpen] = useState(true);
  const [decisionMode, setDecisionMode] = useState<DecisionMode | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [lastAction, setLastAction] = useState("");

  if (!ticket) {
    return <div className="rounded-xl border border-border bg-card p-8 text-center"><h2 className="text-lg font-semibold text-foreground">Ticket not found</h2><p className="mt-2 text-sm text-muted-foreground">This ticket is not part of the demo workspace.</p><Button asChild variant="outline" className="mt-5"><Link to="/refund-tickets">Back to refund tickets</Link></Button></div>;
  }

  const latestDecision = getLatestDecision(ticket.id, state.auditEntries);
  const resolved = isTicketResolved(ticket.id, state.auditEntries);
  const explanation = ticket.id === "refund-1042"
    ? "The verified invoice and purchase date support eligibility under the 30-day window shown in the current demo policy."
    : ticket.conflict
      ? "At 45 days, the request is outside the 30-day window in the current source but inside the 60-day window in the older source. The applicable policy cannot be established from these conflicting samples."
      : "The purchase date, transaction reference, and proof of purchase are unavailable. Eligibility cannot be determined until the purchase is verified.";

  const approveRecommendation = () => {
    recordAction(ticket.id, "Approved", "decision");
    toast.success("Your decision has been recorded.", { description: "Approval recorded. No automatic refund has been issued." });
  };

  const queueDocumentation = () => {
    recordAction(ticket.id, "Documentation requested", "documentation-requested");
    setLastAction("Documentation request queued in this demo.");
    toast.success("Documentation request queued.", { description: "The customer will need to provide purchase verification before a decision." });
  };

  const sendForReview = () => {
    recordAction(ticket.id, "Sent for human review", "human-review");
    setLastAction("Sent for human review.");
    toast.success("Sent for human review.", { description: "The case remains open until a person verifies the missing evidence." });
  };

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="ghost" size="sm" className="-ml-2 text-muted-foreground"><Link to="/refund-tickets"><ArrowDownRight className="size-3.5 rotate-45" aria-hidden="true" /> All refund tickets</Link></Button>
        <TicketStatus ticket={ticket} entries={state.auditEntries} />
      </div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold text-foreground">{ticket.initials}</div>
          <div><p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Refund case · {ticket.id}</p><h2 className="mt-1 text-[26px] font-semibold tracking-[-0.035em] text-foreground">{ticket.customer}</h2><p className="mt-1 text-sm text-muted-foreground">Review the recommendation and the sources behind it.</p></div>
        </div>
        <div className="rounded-xl border border-border bg-card px-4 py-3 text-right"><p className="text-[10px] font-medium uppercase tracking-[0.1em] text-muted-foreground">Requested refund</p><p className="mt-1 text-2xl font-semibold tracking-tight text-foreground">{amount(ticket.amount)}</p></div>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-2 rounded-xl border border-border bg-card p-3 sm:grid-cols-4 sm:gap-4 sm:p-4">
        <div><p className="text-[10px] font-medium uppercase tracking-[0.1em] text-muted-foreground">Purchase date</p><p className="mt-1 text-xs font-semibold text-foreground">{ticket.purchaseDate ?? "Unknown"}</p></div>
        <div><p className="text-[10px] font-medium uppercase tracking-[0.1em] text-muted-foreground">Time since purchase</p><p className="mt-1 text-xs font-semibold text-foreground">{ticket.daysSincePurchase === null ? "Not verified" : `${ticket.daysSincePurchase} days`}</p></div>
        <div><p className="text-[10px] font-medium uppercase tracking-[0.1em] text-muted-foreground">Invoice</p><p className="mt-1 flex items-center gap-1 text-xs font-semibold text-foreground">{ticket.invoice === "Verified" ? <CheckCircle2 className="size-3.5 text-success" aria-hidden="true" /> : <FileQuestion className="size-3.5 text-warning-foreground" aria-hidden="true" />}{ticket.invoice}</p></div>
        <div><p className="text-[10px] font-medium uppercase tracking-[0.1em] text-muted-foreground">Policy source</p><p className="mt-1 text-xs font-semibold text-foreground">{ticket.policyLabel}</p></div>
      </div>

      {latestDecision && <div role="status" className={latestDecision.finalDecision.toLowerCase().startsWith("approved") ? "mb-5 flex items-start gap-3 rounded-xl border border-success/25 bg-success-soft p-4" : "mb-5 flex items-start gap-3 rounded-xl border border-info/25 bg-info-soft p-4"}>
        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
        <div><p className="text-sm font-semibold text-foreground">{latestDecision.finalDecision} · decision recorded</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{latestDecision.actionType === "override" && <><span className="font-semibold text-foreground">AI recommendation overridden by team lead. </span></>}Approval recorded. No automatic refund has been issued.</p></div>
      </div>}

      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.65fr)]">
        <div className="space-y-4">
          <section className={ticket.confidence === 94 ? "overflow-hidden rounded-xl border border-success/25 bg-card" : ticket.conflict ? "overflow-hidden rounded-xl border border-warning/30 bg-card" : "overflow-hidden rounded-xl border border-warning/30 bg-card"}>
            <div className={ticket.confidence === 94 ? "border-b border-success/20 bg-success-soft/55 px-5 py-4" : ticket.conflict ? "border-b border-warning/25 bg-warning-soft/50 px-5 py-4" : "border-b border-warning/25 bg-warning-soft/50 px-5 py-4"}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3"><span className={ticket.confidence === 94 ? "flex size-9 shrink-0 items-center justify-center rounded-lg bg-card text-success-foreground" : "flex size-9 shrink-0 items-center justify-center rounded-lg bg-card text-warning-foreground"}><Sparkles className="size-4" aria-hidden="true" /></span><div><p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">AI analysis · simulated</p><h3 className="mt-1 text-base font-semibold leading-6 text-foreground">{ticket.recommendation}</h3></div></div>
                <span className={ticket.confidence === 94 ? "status-pill status-success" : "status-pill status-warning"}>{ticket.confidenceLabel}{ticket.confidence === null ? "" : ` · ${ticket.confidence}%`}</span>
              </div>
              {ticket.confidence !== null && <div className="mt-4 flex items-center gap-3"><div className="h-1.5 flex-1 overflow-hidden rounded-full bg-success/15"><div className="h-full rounded-full bg-success" style={{ width: `${ticket.confidence}%` }} /></div><span className="text-[10px] font-semibold text-success-foreground">94%</span></div>}
            </div>
            <div className="p-5">
              <div className="mb-4"><p className="text-xs font-semibold text-foreground">Why this recommendation</p><p className="mt-1.5 text-xs leading-6 text-muted-foreground">{explanation}</p></div>
              {ticket.conflict && <div role="alert" className="mb-4 flex items-start gap-2.5 rounded-lg border border-warning/30 bg-warning-soft px-3.5 py-3 text-xs leading-5 text-warning-foreground"><TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" /><span><strong>Conflicting policy sources detected.</strong> This recommendation requires human verification. Two policy versions conflict. Verify the applicable policy before proceeding.</span></div>}
              {ticket.invoice === "Missing" && <div role="alert" className="mb-4 flex items-start gap-2.5 rounded-lg border border-warning/30 bg-warning-soft px-3.5 py-3 text-xs leading-5 text-warning-foreground"><TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" /><span><strong>Missing documentation does not automatically mean the customer is ineligible.</strong> Verify the purchase before making a decision.</span></div>}

              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 px-3.5 py-3">
                <div className="flex items-center gap-2"><BookOpenCheck className="size-4 text-primary" aria-hidden="true" /><span className="text-xs font-medium text-foreground">Evidence and demo source references</span></div>
                <Button variant="ghost" size="sm" className="h-7 px-2 text-primary" aria-expanded={evidenceOpen} onClick={() => setEvidenceOpen((value) => !value)}>
                  {evidenceOpen ? "Hide evidence" : ticket.conflict ? "Review sources" : "View evidence"}<ChevronDown className={`size-3.5 transition-transform ${evidenceOpen ? "rotate-180" : ""}`} aria-hidden="true" />
                </Button>
              </div>

              {evidenceOpen && <div className="space-y-2">
                {ticket.conflict && <ConflictSources />}
                {ticket.whatWeKnow && ticket.whatIsMissing && <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-success/20 bg-success-soft/50 p-3.5"><p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-success-foreground">What we know</p><ul className="space-y-2">{ticket.whatWeKnow.map((fact) => <li key={fact} className="flex items-start gap-2 text-[11px] leading-5 text-foreground"><Check className="mt-0.5 size-3.5 shrink-0 text-success" aria-hidden="true" />{fact}</li>)}</ul></div>
                  <div className="rounded-lg border border-warning/25 bg-warning-soft/55 p-3.5"><p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-warning-foreground">What is missing</p><ul className="space-y-2">{ticket.whatIsMissing.map((fact) => <li key={fact} className="flex items-start gap-2 text-[11px] leading-5 text-warning-foreground"><FileQuestion className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />{fact}</li>)}</ul></div>
                </div>}
                <div className="space-y-2">{ticket.evidence.map((item) => <EvidenceRow key={`${item.label}-${item.source}`} item={item} />)}</div>
                <p className="flex items-start gap-2 px-1 pt-1 text-[10px] leading-4 text-muted-foreground"><Info className="mt-0.5 size-3 shrink-0" aria-hidden="true" />All sources shown here are clearly labeled demo references. They are not connected to a company database.</p>
              </div>}
            </div>
          </section>

          {lastAction && <div role="status" className="rounded-lg border border-success/20 bg-success-soft px-4 py-3 text-xs font-medium text-success-foreground">{lastAction}</div>}
        </div>

        <aside className="space-y-4">
          <section className="rounded-xl border border-border bg-card p-5 shadow-xs">
            <div className="flex items-center gap-2"><span className="flex size-8 items-center justify-center rounded-lg bg-primary/8 text-primary"><UserRoundCheck className="size-4" aria-hidden="true" /></span><h3 className="text-sm font-semibold text-foreground">Human review</h3></div>
            <p className="mt-3 text-xs leading-5 text-muted-foreground">{resolved ? "A team lead has recorded the final decision for this sample case." : ticket.confidence === 94 ? "Review the evidence and record your decision. No refund will be issued automatically." : <><strong className="font-semibold text-warning-foreground">AI is uncertain. Human review required.</strong><span> Inspect the sources and decide what to do next.</span></>}</p>
            {resolved ? <div className="mt-4 rounded-lg border border-success/20 bg-success-soft/60 p-3"><p className="text-xs font-semibold text-success-foreground">{latestDecision?.finalDecision}</p><p className="mt-1 text-[10px] leading-4 text-success-foreground/80">Your decision has been recorded.</p></div> : ticket.id === "refund-1042" ? <Button className="mt-4 w-full" onClick={approveRecommendation}><CheckCircle2 className="size-4" aria-hidden="true" />Approve Recommendation</Button> : ticket.conflict ? <div className="mt-4 space-y-2">
              <Button className="w-full" onClick={() => setDecisionMode("exception")}><CheckCircle2 className="size-4" aria-hidden="true" />Approve Exception</Button>
              <Button variant="outline" className="w-full" onClick={() => setDecisionMode("reject")}><XCircle className="size-4" aria-hidden="true" />Reject Request</Button>
              <Button variant="ghost" className="w-full text-primary" onClick={() => setDecisionMode("override")}><RotateCcw className="size-4" aria-hidden="true" />Override AI Recommendation</Button>
            </div> : <div className="mt-4 space-y-2">
              <Button className="w-full" variant="outline" onClick={queueDocumentation}><FileQuestion className="size-4" aria-hidden="true" />Request Documentation</Button>
              <Button className="w-full" variant="outline" onClick={() => setSearchOpen(true)}><FileSearch className="size-4" aria-hidden="true" />Search Internal Records</Button>
              <Button className="w-full" onClick={sendForReview}><UserRoundCheck className="size-4" aria-hidden="true" />Send for Human Review</Button>
            </div>}
            <div className="mt-4 flex items-start gap-2 border-t border-border pt-3 text-[10px] leading-4 text-muted-foreground"><ShieldAlert className="mt-0.5 size-3.5 shrink-0 text-warning-foreground" aria-hidden="true" /><span>Human approval remains mandatory. This prototype never issues refunds.</span></div>
          </section>

          <section className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-2"><ListChecks className="size-4 text-primary" aria-hidden="true" /><h3 className="text-xs font-semibold text-foreground">Review checklist</h3></div>
            <ul className="mt-3 space-y-2.5 text-[11px] leading-5 text-muted-foreground">
              <li className="flex gap-2"><span className={ticket.invoice === "Verified" ? "check-dot check-dot-done" : "check-dot check-dot-pending"}>{ticket.invoice === "Verified" ? <Check className="size-2.5" aria-hidden="true" /> : "1"}</span>Confirm proof of purchase</li>
              <li className="flex gap-2"><span className={ticket.conflict ? "check-dot check-dot-pending" : ticket.purchaseDate ? "check-dot check-dot-done" : "check-dot check-dot-pending"}>{ticket.conflict || !ticket.purchaseDate ? "2" : <Check className="size-2.5" aria-hidden="true" />}</span>Verify the applicable policy</li>
              <li className="flex gap-2"><span className={resolved ? "check-dot check-dot-done" : "check-dot check-dot-pending"}>{resolved ? <Check className="size-2.5" aria-hidden="true" /> : "3"}</span>Record a human decision</li>
            </ul>
          </section>
          <div className="rounded-xl border border-border bg-muted/45 p-4"><p className="flex items-center gap-2 text-[11px] font-semibold text-foreground"><CircleHelp className="size-3.5 text-muted-foreground" aria-hidden="true" />Need context?</p><p className="mt-1 text-[10px] leading-5 text-muted-foreground">Decision actions and reviewed evidence are saved to the local audit log in this browser.</p></div>
        </aside>
      </div>

      {ticket.conflict && <DecisionDialog ticket={ticket} mode={decisionMode} onClose={() => setDecisionMode(null)} />}
      {ticket.invoice === "Missing" && <InternalSearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />}
    </>
  );
}

export function ReviewQueuePage() {
  const { state } = useTrustdesk();
  const queue = REFUND_TICKETS.filter((ticket) => ticket.id !== "refund-1042" && !isTicketResolved(ticket.id, state.auditEntries));
  return (
    <>
      <SectionHeading eyebrow="Human in the loop" title="Review queue" description="Cases where evidence is incomplete or sources disagree. AI uncertainty is a signal to review, not a decision." action={<span className="status-pill status-warning">{queue.length} awaiting review</span>} />
      {queue.length > 0 ? <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">{queue.map((ticket) => <CaseCard key={ticket.id} ticket={ticket} />)}</div> : <div className="rounded-xl border border-border bg-card px-6 py-12 text-center"><span className="mx-auto flex size-11 items-center justify-center rounded-full bg-success-soft text-success-foreground"><CheckCircle2 className="size-5" aria-hidden="true" /></span><h3 className="mt-3 text-sm font-semibold text-foreground">You’re all caught up</h3><p className="mt-1 text-xs text-muted-foreground">No sample cases are waiting for human review.</p><Button asChild variant="outline" size="sm" className="mt-4"><Link to="/refund-tickets">Browse tickets</Link></Button></div>}
      <div className="mt-5 rounded-xl border border-warning/20 bg-warning-soft/50 p-4 text-xs leading-5 text-warning-foreground"><strong>Remember:</strong> Missing information is not proof of ineligibility. Resolve uncertainty by verifying sources, requesting documents, or escalating to a team lead.</div>
    </>
  );
}

function actionLabel(actionType: string) {
  if (actionType === "override") return "AI recommendation overridden";
  if (actionType === "human-review") return "Sent for human review";
  if (actionType === "documentation-requested") return "Documentation requested";
  return "Human decision";
}

export function AuditLogPage() {
  const { state } = useTrustdesk();
  const entries = [...state.auditEntries].reverse();
  return (
    <>
      <SectionHeading eyebrow="Accountability" title="Audit log" description="A local record of human decisions, overrides, and review actions. Evidence references are saved with each action." action={<span className="status-pill status-neutral">{entries.length} events</span>} />
      {entries.length === 0 ? <div className="rounded-xl border border-border bg-card px-6 py-12 text-center"><span className="mx-auto flex size-11 items-center justify-center rounded-full bg-info-soft text-info-foreground"><FileClock className="size-5" aria-hidden="true" /></span><h3 className="mt-3 text-sm font-semibold text-foreground">No decisions recorded yet</h3><p className="mx-auto mt-1 max-w-[370px] text-xs leading-5 text-muted-foreground">When a team lead approves, rejects, overrides, or escalates a recommendation, the action appears here.</p><Button asChild variant="outline" size="sm" className="mt-4"><Link to="/refund-tickets">Open a refund ticket</Link></Button></div> : <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="hidden grid-cols-[1.1fr_1fr_1.2fr_1fr_1.2fr] gap-4 border-b border-border bg-muted/50 px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground lg:grid"><span>Ticket</span><span>Action</span><span>AI recommendation</span><span>Human decision</span><span>Recorded</span></div>
        <div className="divide-y divide-border">
          {entries.map((entry) => <article key={entry.id} className="grid grid-cols-1 gap-3 px-4 py-4 sm:px-5 lg:grid-cols-[1.1fr_1fr_1.2fr_1fr_1.2fr] lg:items-start lg:gap-4">
            <div><p className="text-xs font-semibold text-foreground">{entry.customer}</p><p className="mt-1 text-[10px] text-muted-foreground">{entry.ticketId}</p></div>
            <div><span className={entry.actionType === "override" ? "status-pill status-warning" : "status-pill status-neutral"}>{actionLabel(entry.actionType)}</span></div>
            <div><p className="text-[10px] font-medium uppercase tracking-[0.08em] text-muted-foreground lg:hidden">AI recommendation</p><p className="text-xs leading-5 text-muted-foreground">{entry.previousRecommendation}</p></div>
            <div><p className="text-[10px] font-medium uppercase tracking-[0.08em] text-muted-foreground lg:hidden">Final human decision</p><p className="text-xs font-semibold text-foreground">{entry.finalDecision}</p>{entry.reason && <p className="mt-1 text-[10px] leading-4 text-muted-foreground">Reason: {entry.reason}</p>}</div>
            <div><p className="text-xs text-foreground">{new Date(entry.timestamp).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p><p className="mt-1 text-[10px] text-muted-foreground">No refund issued</p></div>
            <details className="col-span-full rounded-lg border border-border bg-muted/30 px-3 py-2">
              <summary className="cursor-pointer text-[11px] font-medium text-primary">Evidence reviewed ({entry.evidenceReviewed.length})</summary>
              <ul className="mt-2 space-y-1.5 pl-4 text-[10px] leading-5 text-muted-foreground">{entry.evidenceReviewed.map((evidence) => <li key={evidence} className="list-disc">{evidence}</li>)}</ul>
            </details>
          </article>)}
        </div>
      </div>}
      <div className="mt-4 flex items-start gap-2 text-[10px] leading-5 text-muted-foreground"><Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />Audit entries persist in this browser only. Clearing browser storage or resetting demo data removes them.</div>
    </>
  );
}

export function SettingsPage() {
  const { resetDemo, state } = useTrustdesk();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  const reset = () => {
    resetDemo();
    setConfirmOpen(false);
    setResetDone(true);
    toast.success("Demo data reset.", { description: "Audit history and decisions were cleared from this browser." });
  };

  return (
    <>
      <SectionHeading eyebrow="Workspace controls" title="Settings" description="Manage this browser-based prototype and see what is—and is not—connected." />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(300px,0.8fr)]">
        <div className="space-y-4">
          <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
            <div className="flex items-start gap-3"><span className="flex size-9 items-center justify-center rounded-lg bg-info-soft text-info-foreground"><Sparkles className="size-4" aria-hidden="true" /></span><div><h3 className="text-sm font-semibold text-foreground">Prototype workspace</h3><p className="mt-1 text-xs leading-5 text-muted-foreground">TrustDesk AI demonstrates an evidence-first support workflow. All records and model responses are sample content.</p></div></div>
            <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {[["AI provider", "Simulated responses"], ["Company data", "Not connected"], ["Refund service", "Not connected"], ["Audit storage", "This browser only"]].map(([label, value]) => <div key={label} className="rounded-lg border border-border bg-muted/35 px-3.5 py-3"><p className="text-[10px] font-medium uppercase tracking-[0.1em] text-muted-foreground">{label}</p><p className="mt-1 text-xs font-semibold text-foreground">{value}</p></div>)}
            </div>
          </section>
          <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
            <div className="flex items-start gap-3"><span className="flex size-9 items-center justify-center rounded-lg bg-warning-soft text-warning-foreground"><RotateCcw className="size-4" aria-hidden="true" /></span><div><h3 className="text-sm font-semibold text-foreground">Reset demo data</h3><p className="mt-1 text-xs leading-5 text-muted-foreground">Clear recorded decisions, review actions, and the audit log stored in this browser. Sample tickets remain available.</p></div></div>
            <Button variant="outline" className="mt-4" onClick={() => setConfirmOpen(true)}><RotateCcw className="size-3.5" aria-hidden="true" />Reset demo data</Button>
            {resetDone && <p role="status" className="mt-3 text-xs font-medium text-success-foreground">Demo data reset. Your onboarding choice is unchanged.</p>}
            <p className="mt-3 text-[10px] text-muted-foreground">Current saved audit entries: {state.auditEntries.length}</p>
          </section>
        </div>
        <div className="space-y-4">
          <section className="rounded-xl border border-success/20 bg-success-soft/45 p-5">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-success-foreground"><ShieldCheck className="size-4" aria-hidden="true" />Decision safeguards</h3>
            <ul className="mt-3 space-y-2.5 text-xs leading-5 text-success-foreground/90">
              <li className="flex gap-2"><Check className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />No automatic refunds or approvals</li>
              <li className="flex gap-2"><Check className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />Conflicting policies stay visible</li>
              <li className="flex gap-2"><Check className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />Overrides require a reason</li>
              <li className="flex gap-2"><Check className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />Missing records are not treated as ineligibility</li>
            </ul>
          </section>
          <div className="rounded-xl border border-border bg-card p-5"><p className="text-xs font-semibold text-foreground">Local persistence</p><p className="mt-2 text-xs leading-5 text-muted-foreground">Decision history is saved using this browser’s local storage. It is not shared with a team or synced to an external system.</p><div className="mt-3 flex items-center gap-2 text-[10px] font-medium text-muted-foreground"><span className="size-1.5 rounded-full bg-success" />{state.auditEntries.length ? "Changes saved in this browser" : "Ready for a first review"}</div></div>
        </div>
      </div>
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="rounded-2xl sm:max-w-[440px]">
          <DialogHeader><DialogTitle>Reset demo data?</DialogTitle><DialogDescription className="leading-6">This clears all saved decisions and audit entries from this browser. This cannot be undone.</DialogDescription></DialogHeader>
          <DialogFooter className="gap-2 sm:gap-2"><Button variant="outline" onClick={() => setConfirmOpen(false)}>Cancel</Button><Button variant="destructive" onClick={reset}>Reset demo data</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}