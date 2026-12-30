import { createFileRoute } from "@tanstack/react-router";

import { ReviewQueuePage } from "@/components/trustdesk-pages";

export const Route = createFileRoute("/review-queue")({
  head: () => ({
    meta: [
      { title: "Review Queue · TrustDesk AI" },
      { name: "description", content: "Review refund cases with conflicting or missing evidence before making a decision." },
      { property: "og:title", content: "Review Queue · TrustDesk AI" },
      { property: "og:description", content: "Uncertain cases for a team lead to review." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ReviewQueuePage,
});