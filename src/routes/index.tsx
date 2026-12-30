import { createFileRoute } from "@tanstack/react-router";

import { OverviewPage } from "@/components/trustdesk-pages";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Overview · TrustDesk AI" },
      { name: "description", content: "Review refund cases with evidence-backed recommendations and human control." },
      { property: "og:title", content: "Overview · TrustDesk AI" },
      { property: "og:description", content: "A clearer view of evidence-first refund decisions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OverviewPage,
});
