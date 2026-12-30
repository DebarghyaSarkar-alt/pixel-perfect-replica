import { createFileRoute } from "@tanstack/react-router";

import { TicketListPage } from "@/components/trustdesk-pages";

export const Route = createFileRoute("/refund-tickets/")({
  head: () => ({
    meta: [
      { title: "Refund Tickets · TrustDesk AI" },
      { name: "description", content: "Browse sample refund tickets and open each evidence-first AI review." },
      { property: "og:title", content: "Refund Tickets · TrustDesk AI" },
      { property: "og:description", content: "Browse sample cases and inspect the evidence behind each recommendation." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TicketListPage,
});