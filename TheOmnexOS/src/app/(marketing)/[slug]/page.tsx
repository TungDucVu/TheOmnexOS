import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  MarketingPlaceholderPage,
  type PlaceholderPageSpec,
} from "@/components/marketing/placeholder-page";

const MARKETING_PAGES: Record<string, PlaceholderPageSpec> = {
  // Product
  features: {
    section: "Product",
    sectionHref: "/",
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
    sectionHref: "/",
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
    sectionHref: "/",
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
    sectionHref: "/",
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
        title: "Keep your workflow",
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
    sectionHref: "/",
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

  // Solutions
  freelancers: {
    section: "Solutions",
    sectionHref: "/",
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
    sectionHref: "/",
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
    sectionHref: "/",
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
  founders: {
    section: "Solutions",
    sectionHref: "/",
    title: "Omnex for Founders & Ops",
    summary:
      "Turn company knowledge into action. Make SOPs, decisions, and policies searchable across your team.",
    highlights: [
      {
        title: "Shared team brain",
        detail:
          "Keep manuals, onboarding checklists, and operating decisions structured in one place.",
      },
      {
        title: "Fewer repeated questions",
        detail:
          "Help team members find verified answers grounded in internal docs immediately.",
      },
      {
        title: "Clear accountability",
        detail:
          "Track commitments from leadership syncs into concrete action items.",
      },
    ],
  },
  enterprise: {
    section: "Solutions",
    sectionHref: "/",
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

  // Resources
  guides: {
    section: "Resources",
    sectionHref: "/",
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
    sectionHref: "/",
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
    sectionHref: "/",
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
  "case-studies": {
    section: "Resources",
    sectionHref: "/",
    title: "Case Studies",
    summary:
      "How freelancers, agencies, and B2B sales teams organize isolated client workspaces on TheOmnexOS.",
    highlights: [
      {
        title: "Agency — Nova Retail",
        detail:
          "Surfaces client email deliverables automatically and drafts weekly updates in minutes.",
      },
      {
        title: "B2B Sales — Acme Corp",
        detail:
          "Keeps 25-seat quotes, security briefs, and follow-ups grounded in one deal workspace.",
      },
      {
        title: "Independent Consultants",
        detail:
          "Runs multiple client accounts from one desk without mixing briefs or writing voice.",
      },
    ],
  },
  demo: {
    section: "Resources",
    sectionHref: "/",
    title: "Book a Demo",
    summary:
      "Explore the live interactive workspace right in your browser or walk through TheOmnexOS with our team.",
    highlights: [
      {
        title: "Instant live workspace",
        detail:
          "Test isolated workspaces, Ghost Task extraction, and AI drafts immediately.",
      },
      {
        title: "Team rollout guidance",
        detail:
          "See how agencies and sales teams structure private Brain Vaults.",
      },
      {
        title: "Architecture Q&A",
        detail:
          "Review PostgreSQL RLS isolation and self-hosting options with our engineers.",
      },
    ],
  },

  // Company & Connect
  team: {
    section: "Company",
    sectionHref: "/",
    title: "Our Team",
    summary:
      "A small, craft-obsessed group of engineers and designers building proactive tools for modern work.",
    highlights: [
      {
        title: "Engineering craft",
        detail:
          "Focused on fast interfaces, strict database isolation, and reliable AI pipelines.",
      },
      {
        title: "Design discipline",
        detail:
          "Every pixel, hairline border, and interaction is built for hours of focused daily use.",
      },
      {
        title: "Close to customers",
        detail:
          "We iterate directly with freelancers, agencies, and B2B teams every week.",
      },
    ],
  },
  careers: {
    section: "Company",
    sectionHref: "/",
    title: "Careers at Omnex Labs",
    summary:
      "Join us in building the proactive AI operating system where privacy, speed, and clarity come first.",
    highlights: [
      {
        title: "Product Engineering",
        detail:
          "Full-stack Next.js, TypeScript, PostgreSQL, and structured AI systems.",
      },
      {
        title: "Design Engineering",
        detail:
          "Craft-first interaction design, motion systems, and accessible interfaces.",
      },
      {
        title: "High ownership",
        detail:
          "Small team, direct impact, and clear product taste without bureaucracy.",
      },
    ],
  },
  contact: {
    section: "Company",
    sectionHref: "/",
    title: "Contact Omnex Labs",
    summary:
      "Questions about agency rollouts, enterprise self-hosting, or workspace setup? Reach out to our team.",
    highlights: [
      {
        title: "Product walkthroughs",
        detail:
          "Explore the interactive workspace directly or schedule a guided session for your team.",
      },
      {
        title: "Security & enterprise",
        detail:
          "Discuss PostgreSQL RLS architecture and standalone Docker deployment.",
      },
      {
        title: "Direct support",
        detail:
          "Fast, engineer-backed answers for active workspace users.",
      },
    ],
  },
  privacy: {
    section: "Legal",
    sectionHref: "/",
    title: "Privacy Policy",
    summary:
      "Your workspace documents, tasks, and drafts stay strictly isolated and are never used to train public AI models.",
    highlights: [
      {
        title: "Strict workspace isolation",
        detail:
          "Each workspace is enforced at the database layer via PostgreSQL Row Level Security.",
      },
      {
        title: "Zero third-party training",
        detail:
          "Customer notes, briefs, and replies are never sold or shared for model training.",
      },
      {
        title: "Full customer ownership",
        detail:
          "You retain 100% ownership over all content stored in your workspaces.",
      },
    ],
  },
  terms: {
    section: "Legal",
    sectionHref: "/",
    title: "Terms of Service",
    summary:
      "Clear, straightforward terms built around 100% data ownership and transparent workspace usage.",
    highlights: [
      {
        title: "100% data ownership",
        detail:
          "Everything you create or store in TheOmnexOS belongs solely to you.",
      },
      {
        title: "Responsible AI use",
        detail:
          "Human-in-the-loop review keeps your team accountable and in control.",
      },
      {
        title: "No lock-in",
        detail:
          "Self-hosting and straightforward account management keep you in charge.",
      },
    ],
  },
  community: {
    section: "Connect",
    sectionHref: "/",
    title: "Omnex Community",
    summary:
      "Connect with freelancers, agency leads, and operators sharing workspace workflows and product feedback.",
    highlights: [
      {
        title: "Workflow playbooks",
        detail:
          "Learn how other teams structure isolated client workspaces and weekly recaps.",
      },
      {
        title: "Shape the roadmap",
        detail:
          "Share integration requests and workflow ideas directly with the Omnex Labs team.",
      },
      {
        title: "Early previews",
        detail:
          "Try upcoming connectors and workspace features before general release.",
      },
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(MARKETING_PAGES).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const spec = MARKETING_PAGES[slug];
  if (!spec) return { title: "TheOmnexOS" };
  return { title: spec.title, description: spec.summary };
}

export default async function MarketingSubpage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const spec = MARKETING_PAGES[slug];

  if (!spec) {
    notFound();
  }

  return <MarketingPlaceholderPage spec={spec} />;
}
