import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import {
  createAuditEntry,
  INITIAL_DEMO_STATE,
  readDemoState,
  STORAGE_KEY,
  type AuditActionType,
  type DemoState,
  type TicketId,
} from "@/lib/trustdesk-demo";

interface TrustdeskContextValue {
  state: DemoState;
  ready: boolean;
  completeOnboarding: () => void;
  recordAction: (ticketId: TicketId, finalDecision: string, actionType: AuditActionType, reason?: string) => void;
  resetDemo: () => void;
}

const TrustdeskContext = createContext<TrustdeskContextValue | null>(null);

export function TrustdeskProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(INITIAL_DEMO_STATE);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setState(readDemoState());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // The demo remains usable if browser storage is unavailable.
    }
  }, [ready, state]);

  const completeOnboarding = useCallback(() => {
    setState((current) => ({ ...current, onboardingComplete: true }));
  }, []);

  const recordAction = useCallback(
    (ticketId: TicketId, finalDecision: string, actionType: AuditActionType, reason?: string) => {
      const entry = createAuditEntry({ ticketId, finalDecision, actionType, ...(reason ? { reason } : {}) });
      setState((current) => ({ ...current, auditEntries: [...current.auditEntries, entry] }));
    },
    [],
  );

  const resetDemo = useCallback(() => {
    setState((current) => ({ ...INITIAL_DEMO_STATE, onboardingComplete: current.onboardingComplete }));
  }, []);

  const value = useMemo(
    () => ({ state, ready, completeOnboarding, recordAction, resetDemo }),
    [state, ready, completeOnboarding, recordAction, resetDemo],
  );

  return <TrustdeskContext.Provider value={value}>{children}</TrustdeskContext.Provider>;
}

export function useTrustdesk() {
  const context = useContext(TrustdeskContext);
  if (!context) throw new Error("useTrustdesk must be used inside TrustdeskProvider.");
  return context;
}