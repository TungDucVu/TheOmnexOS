import type { Metadata } from "next";
import Link from "next/link";
import {
  FigGhostTaskWireframe,
  FigIsolationWireframe,
  FigSelfHostWireframe,
} from "@/components/marketing/philosophy-figures";
import {
  FigHumanInControl,
  FigNeverTrainsAi,
  FigStrictSeparation,
} from "@/components/marketing/privacy-figures";
import { SiteFooter, SiteHeader } from "@/components/marketing/site-chrome";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Product",
  description:
    "Explore TheOmnexOS: isolated workspaces, Ghost Task Detector, Brain Vault, and privacy by default.",
};

const CORE_MODULES = [
  {
    title: "Multi-Workspace Isolation",
    detail:
      "Each client, project, or department runs in a sealed space. Switch in one click without mixing briefs, tone, or tasks.",
    Figure: FigIsolationWireframe,
  },
  {
    title: "Ghost Task Detector",
    detail:
      "Reads messy emails and meeting notes to surface forgotten commitments, owners, and deadlines with exact source quotes.",
    Figure: FigGhostTaskWireframe,
  },
  {
    title: "Brain Vault & Voice Drafts",
    detail:
      "Store briefs, pricing, and SOPs per workspace. AI drafts replies grounded only in the active workspace using your voice.",
    Figure: FigSelfHostWireframe,
  },
] as const;

const PRIVACY_MODULES = [
  {
    title: "Strict separation",
    detail: "Docs, tasks, and drafts never cross between workspaces.",
    Figure: FigStrictSeparation,
  },
  {
    title: "Never trains AI",
    detail: "Your private briefs, pricing, and notes never train public models.",
    Figure: FigNeverTrainsAi,
  },
  {
    title: "Human in control",
    detail: "AI drafts and suggests; nothing sends without your click.",
    Figure: FigHumanInControl,
  },
] as const;

export default function ProductPage() {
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
            <span className="font-mono text-xs text-primary">Product</span>
            <h1 className="max-w-3xl text-balance text-4xl font-medium tracking-[-0.03em] text-foreground sm:text-5xl">
              The proactive operating system for isolated work
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Unify scattered docs, emails, and workflows into sealed workspaces
              that catch missed commitments and draft replies in your voice.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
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
          </div>
        </section>

        {/* Core Modules */}
        <section className="border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-20">
            <div className="flex max-w-xl flex-col gap-2">
              <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
                Core capabilities
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Built to eliminate context switching and manual follow-ups.
              </p>
            </div>

            <div className="grid grid-cols-1 border-t border-l border-border md:grid-cols-3">
              {CORE_MODULES.map((item) => {
                const Figure = item.Figure;
                return (
                  <div
                    key={item.title}
                    className="group flex flex-col justify-between gap-8 border-r border-b border-border bg-card/30 p-8 transition-colors duration-150 hover:bg-card/60"
                  >
                    <Figure />
                    <div className="flex flex-col gap-1.5">
                      <h3 className="text-base font-medium text-foreground">
                        {item.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Security & Control */}
        <section className="border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-20">
            <div className="flex max-w-xl flex-col gap-2">
              <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
                Privacy &amp; control built in
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Every workspace is sealed at the database layer from day one.
              </p>
            </div>

            <div className="grid grid-cols-1 border-t border-l border-border md:grid-cols-3">
              {PRIVACY_MODULES.map((item) => {
                const Figure = item.Figure;
                return (
                  <div
                    key={item.title}
                    className="group flex flex-col justify-between gap-8 border-r border-b border-border bg-card/30 p-8 transition-colors duration-150 hover:bg-card/60"
                  >
                    <Figure />
                    <div className="flex flex-col gap-1.5">
                      <h3 className="text-base font-medium text-foreground">
                        {item.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
