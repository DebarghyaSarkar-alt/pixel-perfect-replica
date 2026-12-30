import { createFileRoute } from "@tanstack/react-router";

import { TicketDetailPage } from "@/components/trustdesk-pages";

export const Route = createFileRoute("/refund-tickets/$ticketId")({
  head: ({ params }) => ({
    meta: [
      { title: `Refund Case · TrustDesk AI` },
      { name: "description", content: `Review sample refund case ${params.ticketId} with evidence-backed analysis and human oversight.` },
      { property: "og:title", content: "Refund Case · TrustDesk AI" },
      { property: "og:description", content: "Inspect the evidence, review uncertainty, and record a human decision." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TicketDetailRoute,
});

function TicketDetailRoute() {
  const { ticketId } = Route.useParams();
  return <TicketDetailPage ticketId={ticketId} />;
}