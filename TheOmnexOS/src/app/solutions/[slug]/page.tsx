import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  MarketingPlaceholderPage,
  type PlaceholderPageSpec,
} from "@/components/marketing/placeholder-page";

const SOLUTION_PAGES: Record<string, PlaceholderPageSpec> = {
  freelancers: {
    section: "Solutions",
    sectionHref: "/solutions",
    title: "Omnex for Freelancers",
    summary:
      "Run every client from one calm desk. Keep briefs, conversations, and deliverables separate across private workspaces.",
    highlights: [
      {
        title: "One workspace per client",
        detail:
          "Switch between accounts in a click without mixing rates, briefs, or writing tone.",
      },
      {
        title: "Zero dropped promises",
        detail:
          "Turn informal client requests into tracked tasks with clear deadlines.",
      },
      {
        title: "Faster client replies",
        detail:
          "Draft concise updates grounded in each client’s Brain Vault.",
      },
    ],
  },
  agencies: {
    section: "Solutions",
    sectionHref: "/solutions",
    title: "Omnex for Agencies",
    summary:
      "Keep every client moving. Turn scattered conversations into tracked tasks, deadlines, and weekly recaps.",
    highlights: [
      {
        title: "Strict client separation",
        detail:
          "Each account’s creative briefs, assets, and history stay in its own sealed vault.",
      },
      {
        title: "Scope change capture",
        detail:
          "Catch deliverables hidden inside long client email threads automatically.",
      },
      {
        title: "Weekly client recaps",
        detail:
          "Assemble Thursday status updates in minutes using verified workspace context.",
      },
    ],
  },
  "sales-ops": {
    section: "Solutions",
    sectionHref: "/solutions",
    title: "Omnex for Sales & Ops",
    summary:
      "Never lose the next deal. Turn demo notes into grounded proposals, security follow-ups, and clean next steps.",
    highlights: [
      {
        title: "Deal-specific memory",
        detail:
          "Keep pricing tiers, security briefs, and call notes organized per account.",
      },
      {
        title: "Follow-ups that stick",
        detail:
          "Surface every commitment made on discovery or demo calls before it slips.",
      },
      {
        title: "Grounded proposals",
        detail:
          "Draft accurate follow-ups backed by your latest approved pricing docs.",
      },
    ],
  },
  enterprise: {
    section: "Solutions",
    sectionHref: "/solutions",
    title: "Omnex for Enterprise",
    summary:
      "Database-level tenant isolation and self-hosted Docker deployment options built for security-conscious organizations.",
    highlights: [
      {
        title: "PostgreSQL Row Level Security",
        detail:
          "Tenant boundaries enforced inside the database engine, never only in UI code.",
      },
      {
        title: "Self-hosted deployment",
        detail:
          "Run TheOmnexOS on your own infrastructure with standalone Docker builds.",
      },
      {
        title: "Governed AI workflows",
        detail:
          "Human-in-the-loop review ensures teams stay in full control of external output.",
      },
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(SOLUTION_PAGES).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const spec = SOLUTION_PAGES[slug];
  if (!spec) return { title: "Solutions" };
  return { title: `${spec.title} · Solutions`, description: spec.summary };
}

export default async function SolutionsSubpage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const spec = SOLUTION_PAGES[slug];
  if (!spec) notFound();
  return <MarketingPlaceholderPage spec={spec} />;
}
