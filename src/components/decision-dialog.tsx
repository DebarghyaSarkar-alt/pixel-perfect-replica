import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useTrustdesk } from "@/lib/trustdesk-context";
import type { RefundTicket } from "@/lib/trustdesk-demo";

export type DecisionMode = "exception" | "reject" | "override";

interface DecisionDialogProps {
  ticket: RefundTicket;
  mode: DecisionMode | null;
  onClose: () => void;
}

export function DecisionDialog({ ticket, mode, onClose }: DecisionDialogProps) {
  const { recordAction } = useTrustdesk();
  const [reason, setReason] = useState("");
  const [selectedDecision, setSelectedDecision] = useState<"Approved" | "Rejected">("Approved");
  const [error, setError] = useState("");

  useEffect(() => {
    setReason("");
    setSelectedDecision("Approved");
    setError("");
  }, [mode]);

  const isOpen = mode !== null;
  const isOverride = mode === "exception" || mode === "override";
  const title = mode === "exception" ? "Approve as an exception" : mode === "reject" ? "Reject this request" : "Override AI recommendation";
  const description = mode === "exception"
    ? "The available policies conflict. Record why a human exception is appropriate."
    : mode === "reject"
      ? "Record the reason for your decision. No refund will be issued automatically."
      : "Choose the final decision and explain why it differs from the AI recommendation.";

  const saveDecision = () => {
    if (!reason.trim()) {
      setError("Add a reason before recording this decision.");
      return;
    }
    const finalDecision = mode === "exception" ? "Approved as exception" : mode === "reject" ? "Rejected" : selectedDecision;
    recordAction(ticket.id, finalDecision, isOverride ? "override" : "decision", reason.trim());
    toast.success("Your decision has been recorded.", {
      description: isOverride
        ? `AI recommendation overridden by team lead. ${finalDecision.toLowerCase().startsWith("approved") ? "Approval recorded." : "Rejection recorded."} No automatic refund has been issued.`
        : "Approval or rejection recorded. No automatic refund has been issued.",
    });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
      <DialogContent className="rounded-2xl border-border sm:max-w-[520px]">
        <DialogHeader>
          <div className="mb-1 flex size-10 items-center justify-center rounded-xl bg-warning-soft text-warning-foreground">
            {isOverride ? <AlertTriangle className="size-5" aria-hidden="true" /> : <CheckCircle2 className="size-5" aria-hidden="true" />}
          </div>
          <DialogTitle className="text-xl">{title}</DialogTitle>
          <DialogDescription className="leading-6">{description}</DialogDescription>
        </DialogHeader>

        {mode === "override" && (
          <fieldset className="space-y-2">
            <legend className="mb-2 text-sm font-medium text-foreground">Final human decision</legend>
            <div className="grid grid-cols-2 gap-2">
              {(["Approved", "Rejected"] as const).map((decision) => (
                <Button
                  key={decision}
                  type="button"
                  variant={selectedDecision === decision ? "secondary" : "outline"}
                  className="justify-start"
                  aria-pressed={selectedDecision === decision}
                  onClick={() => setSelectedDecision(decision)}
                >
                  {decision === "Approved" ? <CheckCircle2 aria-hidden="true" /> : <AlertTriangle aria-hidden="true" />}
                  {decision}
                </Button>
              ))}
            </div>
          </fieldset>
        )}

        <div className="space-y-2">
          <label htmlFor="decision-reason" className="text-sm font-medium text-foreground">
            Decision rationale <span className="text-destructive">*</span>
          </label>
          <Textarea
            id="decision-reason"
            value={reason}
            onChange={(event) => {
              setReason(event.target.value);
              if (error) setError("");
            }}
            placeholder="Explain which evidence or policy informed your decision…"
            className="min-h-28 resize-y rounded-xl bg-background text-sm"
          />
          {error && <p role="alert" className="text-xs font-medium text-destructive">{error}</p>}
          <p className="text-xs leading-5 text-muted-foreground">
            This rationale and the evidence reviewed will be saved in the audit log.
          </p>
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={saveDecision} disabled={!reason.trim()}>
            Record human decision
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}