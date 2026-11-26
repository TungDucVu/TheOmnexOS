import type { Metadata } from "next";
import Link from "next/link";
import { PersonaCardsGrid } from "@/components/marketing/persona-cards";
import { SiteFooter, SiteHeader } from "@/components/marketing/site-chrome";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Solutions",
  description:
    "How freelancers, agencies, B2B sales teams, and founders run isolated AI workspaces on TheOmnexOS.",
};

const WORKFLOW_PLAYBOOKS = [
  {
    id: "freelancers",
    segment: "Freelancers & Consultants",
    challenge: "Juggling 4–5 clients with different briefs, rates, and voices.",
    solution:
      "One private workspace per client. Switch in one click with zero re-prompting.",
  },
  {
    id: "agencies",
    segment: "Creative & Tech Agencies",
    challenge: "Scope changes and deadlines buried across long client threads.",
    solution:
      "Ghost Task Detector extracts deliverables automatically and drafts Thursday updates.",
  },
  {
    id: "sales",
    segment: "B2B Sales & RevOps",
    challenge: "Manual CRM updates and forgotten quote or security follow-ups.",
    solution:
      "Capture next steps from every demo call grounded in your latest pricing docs.",
  },
  {
    id: "founders",
    segment: "Founders & Operations",
    challenge: "Scattered SOPs and repeated questions across growing teams.",
    solution:
      "Turn manuals and meeting decisions into an instant, private company brain.",
  },
  {
    id: "enterprise",
    segment: "Enterprise Scale-ups",
    challenge: "Strict data residency and zero-leak compliance requirements.",
    solution:
      "Enforced PostgreSQL Row Level Security with standalone Docker self-hosting.",
  },
] as const;

export default function SolutionsPage() {
  return (
    <div className="flex min-h-full flex-col bg-background text-foreground">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-border">
          <div
            aria-hidden="true"
            className="hero-violet-stage pointer-events-none absolute inset-0"
          />
          <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-20 lg:py-24">
            <span className="font-mono text-xs text-primary">Solutions</span>
            <h1 className="max-w-3xl text-balance text-4xl font-medium tracking-[-0.03em] text-foreground sm:text-5xl">
              Built for solo operators and scaling teams
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Start in sixty seconds for independent client work and expand
              across departments without migrating your data.
            </p>
          </div>
        </section>

        {/* 4 Vertical Persona Cards */}
        <section className="border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-20">
            <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
              By role
            </h2>
            <PersonaCardsGrid />
          </div>
        </section>

        {/* Problem -> Solution Matrix */}
        <section className="border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-20">
            <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
              Every workflow, tailored
            </h2>

            <div className="flex flex-col border-t border-border">
              {WORKFLOW_PLAYBOOKS.map((row) => (
                <div
                  key={row.segment}
                  id={row.id}
                  className="scroll-mt-24 grid grid-cols-1 gap-3 border-b border-border py-7 md:grid-cols-12 md:gap-8"
                >
                  <h3 className="text-sm font-medium text-foreground md:col-span-3">
                    {row.segment}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground md:col-span-4">
                    {row.challenge}
                  </p>
                  <p className="text-sm leading-relaxed text-foreground/90 md:col-span-5">
                    {row.solution}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/onboarding"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "cta-bone h-10 px-5 text-sm font-medium"
                )}
              >
                Start free — 60s setup
              </Link>
              <Link
                href="/pricing"
                className={cn(
                  buttonVariants({
                    variant: "outline",
                    size: "lg",
                    className: "h-10 px-5 text-sm font-medium",
                  }),
                  "press-tactile"
                )}
              >
                View pricing
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
