import { createFileRoute } from "@tanstack/react-router";

import { SettingsPage } from "@/components/trustdesk-pages";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings · TrustDesk AI" },
      { name: "description", content: "Manage this TrustDesk AI prototype and reset its sample review history." },
      { property: "og:title", content: "Settings · TrustDesk AI" },
      { property: "og:description", content: "Prototype settings, data boundaries, and demo reset controls." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});