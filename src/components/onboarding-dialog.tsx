import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, BookOpenCheck, ClipboardCheck, ShieldCheck } from "lucide-react";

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

export function OnboardingDialog() {
  const navigate = useNavigate();
  const { state, ready, completeOnboarding } = useTrustdesk();
  const open = ready && !state.onboardingComplete;

  const startCase = async (ticketId: "refund-1042" | "refund-1088") => {
    completeOnboarding();
    await navigate({ to: "/refund-tickets/$ticketId", params: { ticketId } });
  };

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && completeOnboarding()}>
      <DialogContent className="max-w-[560px] overflow-hidden rounded-2xl border-border p-0">
        <div className="border-b border-border bg-info-soft px-7 pb-6 pt-7 sm:px-8">
          <div className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
            <ShieldCheck className="size-6" aria-hidden="true" />
          </div>
          <DialogHeader>
            <DialogTitle className="text-2xl font-semibold tracking-tight text-foreground">
              Welcome to TrustDesk AI
            </DialogTitle>
            <DialogDescription className="mt-2 max-w-[430px] text-sm leading-6">
              Make better support decisions with evidence-backed AI recommendations.
            </DialogDescription>
          </DialogHeader>
        </div>
        <div className="space-y-3 px-7 py-6 sm:px-8">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Choose where to begin
          </p>
          <Button
            variant="outline"
            className="group h-auto w-full justify-between rounded-xl border-border bg-background px-4 py-4 text-left shadow-none hover:border-primary/30 hover:bg-muted/50"
            onClick={() => void startCase("refund-1042")}
          >
            <span className="flex min-w-0 items-start gap-3">
              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-success-soft text-success-foreground">
                <ClipboardCheck className="size-4" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-foreground">Review a refund request</span>
                <span className="mt-1 block text-xs font-normal leading-5 text-muted-foreground">
                  Start with a verified purchase and an evidence-backed recommendation.
                </span>
              </span>
            </span>
            <ArrowRight className="ml-4 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Button>
          <Button
            variant="outline"
            className="group h-auto w-full justify-between rounded-xl border-border bg-background px-4 py-4 text-left shadow-none hover:border-primary/30 hover:bg-muted/50"
            onClick={() => void startCase("refund-1088")}
          >
            <span className="flex min-w-0 items-start gap-3">
              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-warning-soft text-warning-foreground">
                <BookOpenCheck className="size-4" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-foreground">Explore a sample case</span>
                <span className="mt-1 block text-xs font-normal leading-5 text-muted-foreground">
                  See how conflicting policy documents are surfaced for human review.
                </span>
              </span>
            </span>
            <ArrowRight className="ml-4 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Button>
        </div>
        <DialogFooter className="border-t border-border bg-muted/40 px-7 py-4 sm:px-8">
          <p className="mr-auto text-xs leading-5 text-muted-foreground">
            Demo workspace · Sample data and simulated AI analysis
          </p>
          <Button variant="ghost" size="sm" onClick={completeOnboarding}>
            Skip for now
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}