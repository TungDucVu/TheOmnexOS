import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { InteractiveSandbox } from "@/components/marketing/interactive-sandbox";
import {
  AiCommandBento,
  BeforeAfterChapter,
  PrivacyTrustSection,
  RoleUseCasesExplorer,
} from "@/components/marketing/marketing-chapters";
import { MarketingCommand } from "@/components/marketing/marketing-command";
import {
  FigGhostTaskWireframe,
  FigIsolationWireframe,
  FigSelfHostWireframe,
} from "@/components/marketing/philosophy-figures";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PHILOSOPHY_PILLARS = [
  {
    fig: "FIG 0.1",
    title: "Private per workspace",
    detail:
      "Every client or team stays in its own sealed space—zero mixed context, zero accidental leaks.",
    Figure: FigIsolationWireframe,
  },
  {
    fig: "FIG 0.2",
    title: "Catches what slips",
    detail:
      "Turns messy emails and call notes into clear next steps before a deadline gets missed.",
    Figure: FigGhostTaskWireframe,
  },
  {
    fig: "FIG 0.3",
    title: "Yours to own",
    detail:
      "Never trains public AI models. Start in 60 seconds, or move to your own cloud anytime.",
    Figure: FigSelfHostWireframe,
  },
] as const;

export default function HomePage() {
  return (
    <div className="flex min-h-full flex-col bg-background text-foreground">
      {/* 1. Sticky Glass Navbar */}
      <header className="glass-chrome sticky top-0 z-40 border-b border-border">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
          <Link href="/" className="focus-visible:outline-none">
            <BrandLogo />
          </Link>

          <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
            <a
              href="#why"
              className="transition-colors duration-150 hover:text-foreground"
            >
              Why Omnex
            </a>
            <a
              href="#workflows"
              className="transition-colors duration-150 hover:text-foreground"
            >
              Workflows
            </a>
            <a
              href="#use-cases"
              className="transition-colors duration-150 hover:text-foreground"
            >
              Use cases
            </a>
            <a
              href="#privacy"
              className="transition-colors duration-150 hover:text-foreground"
            >
              Privacy
            </a>
          </nav>

          <div className="flex items-center gap-4">
            <MarketingCommand />
            <Link
              href="/login"
              className="text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground"
            >
              Log in
            </Link>
            <Link
              href="/onboarding"
              className={cn(
                buttonVariants({ size: "sm" }),
                "cta-bone h-9 px-4 text-sm font-medium"
              )}
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* 2. Hero + Live 3-Pane Interactive Window */}
        <section className="border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 pt-14 pb-20 lg:pt-20 lg:pb-24">
            <div className="flex flex-col gap-6">
              <h1 className="max-w-3xl text-balance text-4xl font-medium tracking-[-0.03em] text-foreground sm:text-5xl lg:text-[56px] lg:leading-[1.06]">
                One proactive brain. Zero missed work.
              </h1>

              <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                  Turn scattered docs and emails into private workspaces—catch
                  forgotten promises and draft replies in your voice, solo or as
                  a team.
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/onboarding"
                    className={cn(
                      buttonVariants({ size: "lg" }),
                      "cta-bone h-10 px-5 text-sm font-medium"
                    )}
                  >
                    60s setup
                  </Link>
                  <Link
                    href="/workspace"
                    className={buttonVariants({
                      variant: "outline",
                      size: "lg",
                      className: "h-10 px-5 text-sm font-medium",
                    })}
                  >
                    Open workspace
                  </Link>
                </div>
              </div>
            </div>

            <InteractiveSandbox />
          </div>
        </section>

        {/* 3. Core Value Wireframes (FIG 0.1 - FIG 0.3) */}
        <section id="philosophy" className="border-b border-border">
          <div className="mx-auto w-full max-w-6xl px-6 py-20">
            <div className="grid grid-cols-1 gap-4 pb-12 lg:grid-cols-12 lg:items-end">
              <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl lg:col-span-6">
                Work calmer across every project
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base lg:col-span-6">
                Every workspace holds its own docs, tasks, and writing style—so
                nothing slips and nothing leaks.
              </p>
            </div>

            <div className="grid grid-cols-1 border-t border-l border-border md:grid-cols-3">
              {PHILOSOPHY_PILLARS.map((item) => {
                const Figure = item.Figure;
                return (
                  <div
                    key={item.fig}
                    className="flex flex-col justify-between gap-6 border-r border-b border-border bg-card/30 p-7"
                  >
                    <div className="flex flex-col gap-3">
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {item.fig}
                      </span>
                      <Figure />
                    </div>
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

        {/* 4. Before vs. After — Stop re-explaining your work to AI */}
        <section id="why" className="border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-20">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end">
              <div className="flex flex-col gap-2 lg:col-span-6">
                <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
                  Stop re-explaining your work to AI
                </h2>
              </div>
              <div className="flex flex-col gap-3 lg:col-span-6">
                <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                  Generic AI chats forget your clients and bury action items.
                  TheOmnexOS keeps every project organized and proactive from
                  day one.
                </p>
                <Link
                  href="/onboarding"
                  className="inline-flex w-fit items-center gap-1 text-sm font-medium text-foreground transition-colors duration-150 hover:text-primary"
                >
                  Create your first workspace
                  <ArrowUpRight className="size-4" strokeWidth={1.5} />
                </Link>
              </div>
            </div>

            <BeforeAfterChapter />
          </div>
        </section>

        {/* 5. Daily Workflows — 1-over-2 Bento */}
        <section id="workflows" className="border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-20">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end">
              <div className="flex flex-col gap-2 lg:col-span-6">
                <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
                  How your workday runs on TheOmnexOS
                </h2>
              </div>
              <div className="flex flex-col gap-3 lg:col-span-6">
                <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                  Spot hidden tasks, keep client knowledge in one place, and
                  draft replies in your voice—all without switching tabs.
                </p>
                <Link
                  href="/workspace"
                  className="inline-flex w-fit items-center gap-1 text-sm font-medium text-foreground transition-colors duration-150 hover:text-primary"
                >
                  Try the live workspace
                  <ArrowUpRight className="size-4" strokeWidth={1.5} />
                </Link>
              </div>
            </div>

            <AiCommandBento />
          </div>
        </section>

        {/* 6. Role-Based Use Cases Explorer */}
        <section id="use-cases" className="border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-20">
            <div className="flex max-w-xl flex-col gap-2">
              <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
                Built for how you actually work
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Start solo in sixty seconds and expand to client teams without
                rebuilding your workflow.
              </p>
            </div>

            <RoleUseCasesExplorer />
          </div>
        </section>

        {/* 7. Plain-English Privacy & Trust + Collapsible IT Spec */}
        <section id="privacy" className="border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-20">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end">
              <div className="flex flex-col gap-2 lg:col-span-6">
                <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
                  Private by default. Built to earn your trust.
                </h2>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base lg:col-span-6">
                Your client work is confidential. Every workspace is sealed from
                day one, with enterprise controls ready whenever IT asks.
              </p>
            </div>

            <PrivacyTrustSection />
          </div>
        </section>

        {/* 8. Closing Dual CTA */}
        <section className="mx-auto w-full max-w-6xl px-6 py-24">
          <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div className="flex flex-col gap-2">
              <h2 className="text-3xl font-medium tracking-[-0.03em] text-foreground sm:text-4xl">
                Your work, finally in one calm place.
                <br />
                <span className="text-muted-foreground">
                  Ready in 60 seconds.
                </span>
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/onboarding"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "cta-bone h-11 px-6 text-sm font-medium"
                )}
              >
                Start free — 60s setup
              </Link>
              <Link
                href="/workspace"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className: "h-11 px-6 text-sm font-medium",
                })}
              >
                Open workspace
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Structured Minimal Footer */}
      <footer className="border-t border-border py-12">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-2 gap-8 px-6 text-xs md:grid-cols-5">
          <div className="col-span-2 flex flex-col gap-3">
            <BrandLogo />
            <p className="max-w-xs leading-relaxed text-muted-foreground">
              One proactive work brain with private workspaces, Ghost Task
              detection, and voice-matched drafts.
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            <span className="font-medium text-foreground">Product</span>
            <a
              href="#why"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Why Omnex
            </a>
            <a
              href="#workflows"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Workflows
            </a>
            <a
              href="#use-cases"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Use cases
            </a>
          </div>

          <div className="flex flex-col gap-2.5">
            <span className="font-medium text-foreground">Trust</span>
            <a
              href="#privacy"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Privacy &amp; Security
            </a>
            <a
              href="#philosophy"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              How it works
            </a>
          </div>

          <div className="flex flex-col gap-2.5">
            <span className="font-medium text-foreground">Start</span>
            <Link
              href="/onboarding"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              60s setup
            </Link>
            <Link
              href="/workspace"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Workspace
            </Link>
            <Link
              href="/login"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Log in
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
