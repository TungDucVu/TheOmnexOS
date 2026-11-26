import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  MarketingPlaceholderPage,
  type PlaceholderPageSpec,
} from "@/components/marketing/placeholder-page";

const PRODUCT_PAGES: Record<string, PlaceholderPageSpec> = {
  features: {
    section: "Product",
    sectionHref: "/product",
    title: "Platform features",
    summary:
      "The 3-pane command center combining isolated workspaces, Ghost Task detection, Brain Vault memory, and voice-matched drafts.",
    highlights: [
      {
        title: "3-pane command center",
        detail:
          "Switch workspaces on the left, review threads in the middle, and approve grounded replies on the right.",
      },
      {
        title: "Keyboard-first speed",
        detail:
          "Jump between workspaces, tasks, and documents instantly with command search.",
      },
      {
        title: "Calm by design",
        detail:
          "Built to reduce noise so every client commitment stays visible without constant manual sorting.",
      },
    ],
  },
  brain: {
    section: "Product",
    sectionHref: "/product",
    title: "Brain Vault",
    summary:
      "Each client or team gets its own private Brain Vault—holding briefs, pricing sheets, history, and writing tone without cross-workspace bleed.",
    highlights: [
      {
        title: "Workspace-scoped memory",
        detail:
          "Store notes, pasted threads, and briefs strictly inside the workspace they belong to.",
      },
      {
        title: "Consistent client tone",
        detail:
          "Set writing preferences per workspace so drafts always sound natural to each audience.",
      },
      {
        title: "Instant retrieval",
        detail:
          "Pull the right brief or pricing note into replies without searching across five folders.",
      },
    ],
  },
  ai: {
    section: "Product",
    sectionHref: "/product",
    title: "Proactive AI",
    summary:
      "Move beyond passive chat prompts. Omnex identifies buried promises in threads and prepares grounded drafts ready for your review.",
    highlights: [
      {
        title: "Ghost Task Detector",
        detail:
          "Surfaces commitments and deadlines hidden inside client conversations as structured tasks.",
      },
      {
        title: "Grounded reply drafts",
        detail:
          "Drafts responses using only the active workspace’s Brain Vault documents.",
      },
      {
        title: "Human in control",
        detail:
          "AI suggests and drafts; you review, edit, and approve before anything is sent.",
      },
    ],
  },
  workflows: {
    section: "Product",
    sectionHref: "/product",
    title: "Workflows",
    summary:
      "Follow work from incoming client message to tracked deadline and approved reply—without rebuilding your existing tool stack.",
    highlights: [
      {
        title: "Connect → Organize → Detect → Approve",
        detail:
          "A single four-step daily loop that keeps every client account moving.",
      },
      {
        title: "Zero rip-and-replace",
        detail:
          "Start with one client workspace and expand across teams at your own pace.",
      },
      {
        title: "Clear handoffs",
        detail:
          "Turn unstructured client updates into clean deliverables and weekly recaps.",
      },
    ],
  },
  security: {
    section: "Product",
    sectionHref: "/product",
    title: "Security & isolation",
    summary:
      "Multi-workspace isolation enforced at the PostgreSQL Row Level Security layer, with zero public AI model training on your data.",
    highlights: [
      {
        title: "PostgreSQL RLS isolation",
        detail:
          "Every query is scoped by authenticated session identity and workspace_id in PostgreSQL.",
      },
      {
        title: "Never trains public AI",
        detail:
          "Your client briefs, pricing, and notes remain strictly yours.",
      },
      {
        title: "Human approval by default",
        detail:
          "No automated emails or external actions trigger without your explicit click.",
      },
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(PRODUCT_PAGES).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const spec = PRODUCT_PAGES[slug];
  if (!spec) return { title: "Product" };
  return { title: `${spec.title} · Product`, description: spec.summary };
}

export default async function ProductSubpage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const spec = PRODUCT_PAGES[slug];
  if (!spec) notFound();
  return <MarketingPlaceholderPage spec={spec} />;
}
