import type { Metadata } from "next";
import { MarketingPlaceholderPage } from "@/components/marketing/placeholder-page";

export const metadata: Metadata = {
  title: "API",
  description:
    "Programmatic endpoints for workspaces, Brain Vault documents, Ghost Tasks, and streaming drafts.",
};

export default function ApiOverviewPage() {
  return (
    <MarketingPlaceholderPage
      spec={{
        section: "Resources",
        sectionHref: "/",
        title: "API Reference",
        summary:
          "Programmatic endpoints for workspaces, Brain Vault documents, Ghost Tasks, and streaming drafts.",
        statusLabel: "Coming soon",
        highlights: [
          {
            title: "Session-authenticated routes",
            detail:
              "Every request forwards user identity so PostgreSQL RLS policies always apply.",
          },
          {
            title: "Structured extraction",
            detail:
              "Schema-validated task detection and workspace-scoped draft streaming.",
          },
          {
            title: "Developer docs rollout",
            detail:
              "Public API keys and webhook documentation are on our upcoming roadmap.",
          },
        ],
      }}
    />
  );
}
