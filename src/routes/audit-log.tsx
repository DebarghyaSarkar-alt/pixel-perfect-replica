import { createFileRoute } from "@tanstack/react-router";

import { AuditLogPage } from "@/components/trustdesk-pages";

export const Route = createFileRoute("/audit-log")({
  head: () => ({
    meta: [
      { title: "Audit Log · TrustDesk AI" },
      { name: "description", content: "Review the decisions, overrides, and evidence references recorded in this browser." },
      { property: "og:title", content: "Audit Log · TrustDesk AI" },
      { property: "og:description", content: "A local record of human decisions and reviewed evidence." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuditLogPage,
});