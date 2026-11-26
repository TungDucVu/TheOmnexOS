import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  MarketingPlaceholderPage,
  type PlaceholderPageSpec,
} from "@/components/marketing/placeholder-page";

const RESOURCE_PAGES: Record<string, PlaceholderPageSpec> = {
  docs: {
    section: "Resources",
    sectionHref: "/docs",
    title: "Documentation",
    summary:
      "Architecture guides, PostgreSQL RLS isolation policies, and self-hosting references for TheOmnexOS.",
    highlights: [
      {
        title: "Workspace isolation model",
        detail:
          "Learn how authenticated sessions and RLS policies protect every workspace.",
      },
      {
        title: "Self-hosting with Docker",
        detail:
          "Deploy standalone builds on your own cloud or private VPC.",
      },
      {
        title: "Quickstart onboarding",
        detail:
          "Create your first workspace, add Brain Vault notes, and run Ghost Task extraction.",
      },
    ],
  },
  api: {
    section: "Resources",
    sectionHref: "/docs",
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
  },
  guides: {
    section: "Resources",
    sectionHref: "/docs",
    title: "Guides & Playbooks",
    summary:
      "Practical patterns for running multi-client workspaces, catching missed commitments, and building a calm team brain.",
    highlights: [
      {
        title: "Multi-client workspace setup",
        detail:
          "How freelancers and agencies organize briefs, tone, and weekly recaps.",
      },
      {
        title: "Catching Ghost Tasks",
        detail:
          "Turn long client threads and meeting notes into clear, verifiable deadlines.",
      },
      {
        title: "Voice-matched drafting",
        detail:
          "Configure concise, warm, or executive tone profiles per workspace.",
      },
    ],
  },
  blog: {
    section: "Resources",
    sectionHref: "/resources/blog",
    title: "Omnex Blog",
    summary:
      "Essays from Omnex Labs on proactive AI, calm software interfaces, and isolated workspace memory.",
    highlights: [
      {
        title: "Why shared AI chats break down for client work",
        detail:
          "Separating briefs, tone, and history per workspace prevents costly context mistakes.",
      },
      {
        title: "Designing quiet software",
        detail:
          "Why restraint, clear typography, and predictable motion beat noisy AI dashboards.",
      },
      {
        title: "Human-in-the-loop by default",
        detail:
          "Building proactive assistance that prepares work without taking control away.",
      },
    ],
  },
  changelog: {
    section: "Resources",
    sectionHref: "/resources/changelog",
    title: "Changelog",
    summary:
      "Recent releases, workspace upgrades, and design refinements shipped by Omnex Labs.",
    highlights: [
      {
        title: "Interactive 3-pane workspace",
        detail:
          "Live inbox, Ghost Task Detector, Brain Vault, and streaming AI Draft in one calm view.",
      },
      {
        title: "PostgreSQL RLS isolation",
        detail:
          "Strict tenant policies active across workspaces, knowledge items, and tasks.",
      },
      {
        title: "Precision Dark design system",
        detail:
          "Calibrated dark surfaces, hairline grids, and accessible keyboard navigation.",
      },
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(RESOURCE_PAGES).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const spec = RESOURCE_PAGES[slug];
  if (!spec) return { title: "Resources" };
  return { title: `${spec.title} · Resources`, description: spec.summary };
}

export default async function ResourcesSubpage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const spec = RESOURCE_PAGES[slug];
  if (!spec) notFound();
  return <MarketingPlaceholderPage spec={spec} />;
}
