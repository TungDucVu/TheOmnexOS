import Link from "next/link";
import { Lock, ShieldCheck, UserCheck } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { InteractiveSandbox } from "@/components/marketing/interactive-sandbox";
import { PrivacyItToggle } from "@/components/marketing/marketing-chapters";
import { MarketingCommand } from "@/components/marketing/marketing-command";
import {
  FigGhostTaskWireframe,
  FigIsolationWireframe,
  FigSelfHostWireframe,
} from "@/components/marketing/philosophy-figures";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PILLARS = [
  {
    fig: "FIG 0.1",
    title: "Private per workspace",
    detail: "Each client or team stays sealed—zero mixed context or leaks.",
    Figure: FigIsolationWireframe,
  },
  {
    fig: "FIG 0.2",
    title: "Catches what slips",
    detail: "Turns messy emails and notes into clear tasks with deadlines.",
    Figure: FigGhostTaskWireframe,
  },
  {
    fig: "FIG 0.3",
    title: "Drafts in your voice",
    detail: "Writes grounded replies using only the active workspace’s docs.",
    Figure: FigSelfHostWireframe,
  },
] as const;

const USE_CASES = [
  {
    role: "Freelancers",
    outcome:
      "Run five clients from one desk without ever mixing briefs or tone.",
  },
  {
    role: "Agencies",
    outcome:
      "Turn messy client email feedback into tracked tasks and weekly updates.",
  },
  {
    role: "B2B Sales",
    outcome:
      "Keep quotes, pricing docs, and follow-ups tied to every active deal.",
  },
  {
    role: "Founders & Ops",
    outcome:
      "Turn scattered SOPs and meeting notes into an instant team brain.",
  },
] as const;

const TRUST_POINTS = [
  {
    icon: Lock,
    title: "Strict separation",
    detail: "Docs, tasks, and drafts never cross between workspaces.",
  },
  {
    icon: ShieldCheck,
    title: "Never trains AI",
    detail: "Your briefs, pricing, and notes stay strictly yours.",
  },
  {
    icon: UserCheck,
    title: "Human in control",
    detail: "AI suggests and drafts; nothing sends without your click.",
  },
] as const;

export default function HomePage() {
  return (
    <div className="flex min-h-full flex-col bg-background text-foreground">
      {/* Quiet Glass Navbar */}
      <header className="glass-chrome sticky top-0 z-40 border-b border-border">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
          <Link href="/" className="focus-visible:outline-none">
            <BrandLogo />
          </Link>

          <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
            <a
              href="#how-it-works"
              className="transition-colors duration-150 hover:text-foreground"
            >
              How it works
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
        {/* 1. Hero + The Single Interactive Showcase */}
        <section className="relative overflow-hidden border-b border-border">
          <div
            aria-hidden="true"
            className="hero-violet-stage pointer-events-none absolute inset-0"
          />
          <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 pt-16 pb-24 lg:pt-24 lg:pb-28">
            <div className="flex flex-col gap-6">
              <h1 className="animate-hero-enter max-w-3xl text-balance text-4xl font-medium tracking-[-0.03em] text-foreground sm:text-5xl lg:text-[56px] lg:leading-[1.06]">
                One proactive brain. Zero missed work.
              </h1>

              <div
                style={{ animationDelay: "60ms" }}
                className="animate-hero-enter flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
              >
                <p className="max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
                  Keep every client or team in a private workspace—catch missed
                  promises and draft replies in your voice.
                </p>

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
              </div>
            </div>

            <div
              style={{ animationDelay: "120ms" }}
              className="animate-hero-enter"
            >
              <InteractiveSandbox />
            </div>
          </div>
        </section>

        {/* 2. How It Works — 3 Quiet Isometric Columns */}
        <section id="how-it-works" className="border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 py-24">
            <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
              Three ideas. One calm workspace.
            </h2>

            <div className="grid grid-cols-1 border-t border-l border-border md:grid-cols-3">
              {PILLARS.map((item) => {
                const Figure = item.Figure;
                return (
                  <div
                    key={item.fig}
                    className="group flex flex-col justify-between gap-8 border-r border-b border-border bg-card/30 p-8 transition-colors duration-150 hover:bg-card/60"
                  >
                    <div className="flex flex-col gap-4">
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

        {/* 3. Use Cases — 4 Scannable Hairline Rows */}
        <section id="use-cases" className="border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 py-24">
            <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
              Built for solo work and teams
            </h2>

            <div className="flex flex-col border-t border-border">
              {USE_CASES.map((item) => (
                <div
                  key={item.role}
                  className="grid grid-cols-1 gap-2 border-b border-border px-2 py-7 transition-colors duration-150 hover:bg-white/[0.02] md:grid-cols-12 md:items-baseline md:gap-8"
                >
                  <h3 className="text-base font-medium text-foreground md:col-span-4">
                    {item.role}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground sm:text-base md:col-span-8">
                    {item.outcome}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Privacy by Default + Collapsed IT Specs */}
        <section id="privacy" className="border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 py-24">
            <div className="flex max-w-xl flex-col gap-2">
              <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
                Private by default
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Your client work stays confidential from day one.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {TRUST_POINTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex flex-col gap-2.5">
                    <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                      <Icon
                        className="size-4 text-muted-foreground"
                        strokeWidth={1.5}
                      />
                      <h3>{item.title}</h3>
                    </div>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {item.detail}
                    </p>
                  </div>
                );
              })}
            </div>

            <PrivacyItToggle />
          </div>
        </section>

        {/* 5. Closing CTA */}
        <section className="mx-auto w-full max-w-6xl px-6 py-28">
          <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <h2 className="text-3xl font-medium tracking-[-0.03em] text-foreground sm:text-4xl">
              Your work, in one calm place.
              <br />
              <span className="text-muted-foreground">
                Ready in 60 seconds.
              </span>
            </h2>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/onboarding"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "cta-bone h-11 px-6 text-sm font-medium"
                )}
              >
                Start free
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

      {/* Minimal 1-Row Footer */}
      <footer className="border-t border-border py-8">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 px-6 text-xs text-muted-foreground sm:flex-row">
          <BrandLogo />
          <div className="flex flex-wrap items-center gap-6">
            <a
              href="#how-it-works"
              className="transition-colors hover:text-foreground"
            >
              How it works
            </a>
            <a
              href="#use-cases"
              className="transition-colors hover:text-foreground"
            >
              Use cases
            </a>
            <a
              href="#privacy"
              className="transition-colors hover:text-foreground"
            >
              Privacy
            </a>
            <Link
              href="/login"
              className="transition-colors hover:text-foreground"
            >
              Log in
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
