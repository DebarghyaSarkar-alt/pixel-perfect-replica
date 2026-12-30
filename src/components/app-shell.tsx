import { useState } from "react";
import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileClock,
  LayoutDashboard,
  Menu,
  Settings2,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { OnboardingDialog } from "@/components/onboarding-dialog";
import { Toaster } from "@/components/ui/sonner";
import { getDashboardMetrics } from "@/lib/trustdesk-demo";
import { cn } from "@/lib/utils";
import { TrustdeskProvider, useTrustdesk } from "@/lib/trustdesk-context";

const navigation = [
  { label: "Overview", to: "/", icon: LayoutDashboard },
  { label: "Refund Tickets", to: "/refund-tickets", icon: ClipboardList },
  { label: "Review Queue", to: "/review-queue", icon: Activity },
  { label: "Audit Log", to: "/audit-log", icon: FileClock },
  { label: "Settings", to: "/settings", icon: Settings2 },
] as const;

function TrustdeskSidebar() {
  const path = useRouterState({ select: (router) => router.location.pathname });
  const { state } = useTrustdesk();
  const pendingReviews = getDashboardMetrics(state).pending;
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeLabel = navigation.find((item) => item.to === path || (item.to === "/refund-tickets" && path.startsWith("/refund-tickets/")))?.label ?? "Overview";

  return (
    <>
      {mobileOpen && <button aria-label="Close navigation" className="fixed inset-0 z-30 bg-foreground/30 md:hidden" onClick={() => setMobileOpen(false)} />}
      <aside className={cn(
        "z-40 hidden shrink-0 flex-col border-r border-border bg-card transition-[width] duration-200 md:flex",
        collapsed ? "md:w-[76px]" : "md:w-[248px]",
        mobileOpen && "fixed inset-y-0 left-0 flex w-[268px] shadow-xl md:relative md:shadow-none",
      )}>
        <div className={cn("flex h-[76px] items-center border-b border-border", collapsed ? "justify-center px-3" : "gap-3 px-5")}>
          <Link to="/" className="flex min-w-0 items-center gap-3" aria-label="TrustDesk AI overview">
            <span className="trustdesk-mark flex size-10 shrink-0 items-center justify-center rounded-xl text-primary-foreground">
              <ShieldCheck className="size-[21px]" aria-hidden="true" />
            </span>
            {!collapsed && <span className="min-w-0">
              <span className="block text-[15px] font-bold tracking-[-0.03em] text-foreground">TrustDesk <span className="text-primary">AI</span></span>
              <span className="mt-0.5 block text-[10px] font-medium uppercase tracking-[0.13em] text-muted-foreground">Support operations</span>
            </span>}
          </Link>
          <button className="ml-auto flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted md:hidden" aria-label="Close navigation" onClick={() => setMobileOpen(false)}>
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        {!collapsed && <div className="mx-4 mt-5 flex items-center gap-2 rounded-lg border border-border bg-muted/60 px-3 py-2">
          <span className="flex size-7 items-center justify-center rounded-md bg-primary/10 text-primary"><Sparkles className="size-3.5" aria-hidden="true" /></span>
          <span className="min-w-0 flex-1"><span className="block text-[11px] font-semibold text-foreground">Demo workspace</span><span className="block text-[10px] text-muted-foreground">Simulated AI · Sample data</span></span>
          <span className="size-1.5 rounded-full bg-success" aria-label="Demo mode active" />
        </div>}

        <nav className="flex-1 space-y-1 px-3 pt-6" aria-label="Main navigation">
          {!collapsed && <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">Workspace</p>}
          {navigation.map((item) => {
            const active = item.to === path || (item.to === "/refund-tickets" && path.startsWith("/refund-tickets/"));
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                aria-current={active ? "page" : undefined}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "group flex h-10 items-center gap-3 rounded-lg px-3 text-[13px] font-medium transition-colors",
                  collapsed && "justify-center px-0",
                  active ? "bg-primary/8 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <item.icon className={cn("size-[17px] shrink-0", active && "text-primary")} aria-hidden="true" />
                {!collapsed && <span>{item.label}</span>}
                {!collapsed && item.label === "Review Queue" && pendingReviews > 0 && <span className="ml-auto rounded-full bg-warning-soft px-2 py-0.5 text-[10px] font-semibold text-warning-foreground">{pendingReviews}</span>}
              </Link>
            );
          })}
        </nav>

        <div className={cn("border-t border-border p-3", collapsed && "px-2")}>
          {!collapsed && <div className="rounded-lg bg-info-soft px-3 py-3">
            <p className="text-[11px] font-semibold text-info-foreground">People stay in control</p>
            <p className="mt-1 text-[10px] leading-4 text-info-foreground/80">AI suggestions never issue a refund.</p>
          </div>}
          <Button variant="ghost" size="sm" className={cn("mt-2 w-full text-muted-foreground", collapsed ? "px-0" : "justify-start")} onClick={() => setCollapsed((value) => !value)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
            {collapsed ? <ChevronRight className="size-4" aria-hidden="true" /> : <><ChevronLeft className="size-4" aria-hidden="true" /><span>Collapse sidebar</span></>}
          </Button>
        </div>
      </aside>

      <button className="fixed left-3 top-4 z-20 flex size-9 items-center justify-center rounded-lg border border-border bg-card text-foreground shadow-xs md:hidden" aria-label="Open navigation" onClick={() => setMobileOpen(true)}>
        <Menu className="size-4" aria-hidden="true" />
      </button>
      <span className="sr-only" aria-live="polite">Current section: {activeLabel}</span>
    </>
  );
}

function WorkspaceHeader() {
  const path = useRouterState({ select: (router) => router.location.pathname });
  const title = navigation.find((item) => item.to === path || (item.to === "/refund-tickets" && path.startsWith("/refund-tickets/")))?.label ?? "Overview";

  return (
    <header className="flex h-[76px] items-center justify-between border-b border-border bg-card px-4 pl-[60px] sm:px-7 sm:pl-7">
      <div>
        <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">TrustDesk AI <span className="mx-1.5 text-border">/</span> {title}</p>
        <h1 className="mt-1 text-sm font-semibold text-foreground">{title}</h1>
      </div>
      <div className="flex items-center gap-3">
        <span className="hidden items-center gap-1.5 rounded-full border border-info/20 bg-info-soft px-2.5 py-1 text-[10px] font-semibold text-info-foreground sm:inline-flex"><Sparkles className="size-3" aria-hidden="true" /> Simulated AI</span>
        <div className="flex size-9 items-center justify-center rounded-full border border-border bg-muted text-[11px] font-semibold text-foreground" aria-label="TrustDesk demo workspace">TD</div>
      </div>
    </header>
  );
}

export function AppShell() {
  return (
    <TrustdeskProvider>
      <div className="flex min-h-screen bg-background text-foreground">
        <TrustdeskSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <WorkspaceHeader />
          <main className="min-w-0 flex-1">
            <div className="mx-auto w-full max-w-[1260px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
              {/* Route content renders here. */}
              <div id="trustdesk-route-content"><Outlet /></div>
            </div>
          </main>
          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-card px-5 py-3 text-[10px] text-muted-foreground sm:px-8">
            <span>TrustDesk AI prototype · Sample data only</span>
            <span className="flex items-center gap-1.5"><ShieldCheck className="size-3 text-success" aria-hidden="true" /> Human approval required for every final decision</span>
          </footer>
        </div>
      </div>
      <OnboardingDialog />
      <Toaster position="bottom-right" />
    </TrustdeskProvider>
  );
}