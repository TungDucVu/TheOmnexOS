import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter, SiteHeader } from "@/components/marketing/site-chrome";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PAGES: Record<
  string,
  {
    eyebrow: string;
    title: string;
    summary: string;
    bullets: { title: string; detail: string }[];
  }
> = {
  changelog: {
    eyebrow: "Changelog",
    title: "Recent updates",
    summary: "Continuous improvements to speed, isolation, and proactive AI.",
    bullets: [
      {
        title: "3-Pane Interactive Workspace",
        detail:
          "Live inbox, Ghost Task Detector, Brain Vault, and streaming AI Draft in one unified view.",
      },
      {
        title: "PostgreSQL RLS Isolation",
        detail:
          "Strict tenant policies active across workspaces, knowledge items, and tasks.",
      },
    ],
  },
  blog: {
    eyebrow: "Company Blog",
    title: "Notes on proactive work",
    summary:
      "Essays from Omnex Labs on isolated AI workspaces, calm UX, and team memory.",
    bullets: [
      {
        title: "Why shared AI chats break down for agencies",
        detail:
          "Separating briefs, tone, and tasks per client prevents costly context leaks.",
      },
    ],
  },
  "case-studies": {
    eyebrow: "Case Studies",
    title: "How teams run on TheOmnexOS",
    summary:
      "Real workflows from freelancers, agencies, and B2B sales teams.",
    bullets: [
      {
        title: "Agency — Nova Retail",
        detail:
          "Catches every client email deliverable automatically and drafts weekly updates in minutes.",
      },
      {
        title: "B2B Sales — Acme Corp",
        detail:
          "Keeps 25-seat quotes, security docs, and follow-ups grounded in one deal workspace.",
      },
    ],
  },
  demo: {
    eyebrow: "Book a Demo",
    title: "See TheOmnexOS with your team",
    summary:
      "Try the live workspace immediately or start your 60-second setup.",
    bullets: [
      {
        title: "Instant sandbox",
        detail:
          "Explore isolated workspaces, Ghost Task detection, and AI Drafts right in your browser.",
      },
    ],
  },
  careers: {
    eyebrow: "Careers",
    title: "Build with Omnex Labs",
    summary:
      "We are a small, craft-obsessed team building the proactive AI operating system.",
    bullets: [
      {
        title: "Engineering & Design",
        detail:
          "We care deeply about speed, database-level security, and quiet interfaces.",
      },
    ],
  },
  terms: {
    eyebrow: "Legal",
    title: "Terms of Service",
    summary:
      "You retain 100% ownership of all documents, tasks, and drafts stored in TheOmnexOS.",
    bullets: [
      {
        title: "Data ownership",
        detail:
          "Your workspace data is never sold and never used to train public AI models.",
      },
    ],
  },
  security: {
    eyebrow: "Security",
    title: "Private by architecture",
    summary:
      "Multi-workspace isolation enforced at the PostgreSQL Row Level Security layer.",
    bullets: [
      {
        title: "Strict tenant isolation",
        detail:
          "Every query is verified by JWT identity and scoped to workspace_id inside PostgreSQL.",
      },
      {
        title: "Zero model training",
        detail:
          "Your briefs, quotes, and notes are never used to train public AI models.",
      },
    ],
  },
  "api-reference": {
    eyebrow: "API Reference",
    title: "Build on TheOmnexOS",
    summary:
      "Typed REST endpoints for workspaces, Brain Vault documents, Ghost Tasks, and streaming drafts.",
    bullets: [
      {
        title: "Session-authenticated routes",
        detail:
          "All endpoints forward the user session so database-level RLS policies always apply.",
      },
      {
        title: "Structured AI outputs",
        detail:
          "Zod-validated task extraction and workspace-grounded streaming responses.",
      },
    ],
  },
  guides: {
    eyebrow: "Guides",
    title: "Workspace playbooks",
    summary:
      "Step-by-step patterns for running isolated client desks, agencies, and B2B deals.",
    bullets: [
      {
        title: "Multi-client isolation",
        detail:
          "How to structure separate Brain Vaults and voice tones for each client account.",
      },
      {
        title: "Zero missed promises",
        detail:
          "Using Ghost Task Detector to turn incoming threads into verified deadlines.",
      },
    ],
  },
  contact: {
    eyebrow: "Contact",
    title: "Talk with Omnex Labs",
    summary:
      "Questions about self-hosting, agency rollouts, or enterprise workspaces? We are here to help.",
    bullets: [
      {
        title: "Direct support & demos",
        detail:
          "Start a free workspace in 60 seconds or reach out for a guided team walkthrough.",
      },
    ],
  },
  privacy: {
    eyebrow: "Legal",
    title: "Privacy Policy",
    summary:
      "Your workspace documents, tasks, and drafts stay strictly isolated and are never used to train public AI models.",
    bullets: [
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
    ],
  },
  community: {
    eyebrow: "Connect",
    title: "Omnex Community",
    summary:
      "Connect with freelancers, agency leads, and operators sharing workspace workflows and product feedback.",
    bullets: [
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
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(PAGES).map((slug) => ({ slug }));
}

export default async function MarketingSubpage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = PAGES[slug];

  if (!page) {
    notFound();
  }

  return (
    <div className="flex min-h-full flex-col bg-background text-foreground">
      <SiteHeader />

      <main className="flex-1">
        <section className="mx-auto flex w-full max-w-4xl flex-col gap-12 px-6 py-20 lg:py-28">
          <div className="flex flex-col gap-4">
            <span className="font-mono text-xs text-primary">
              {page.eyebrow}
            </span>
            <h1 className="text-balance text-3xl font-medium tracking-[-0.03em] text-foreground sm:text-5xl">
              {page.title}
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
              {page.summary}
            </p>
          </div>

          <div className="grid grid-cols-1 border-t border-l border-border md:grid-cols-2">
            {page.bullets.map((item) => (
              <div
                key={item.title}
                className="flex flex-col gap-2 border-r border-b border-border bg-card/30 p-7"
              >
                <h2 className="text-base font-medium text-foreground">
                  {item.title}
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/onboarding"
              className={cn(
                buttonVariants({ size: "lg" }),
                "cta-bone h-10 px-5 text-sm font-medium"
              )}
            >
              Start free
            </Link>
            <Link
              href="/workspace"
              className={cn(
                buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className: "h-10 px-5 text-sm font-medium",
                }),
                "press-tactile"
              )}
            >
              Open workspace
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
