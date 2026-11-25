import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { InteractiveSandbox } from "@/components/marketing/interactive-sandbox";
import { MarketingCommand } from "@/components/marketing/marketing-command";
import { PersonaCardsGrid } from "@/components/marketing/persona-cards";
import { SmoothNavLink } from "@/components/marketing/smooth-nav-link";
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
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PILLARS = [
  {
    title: "Private per workspace",
    detail: "Each client or team stays sealed—zero mixed context or leaks.",
    Figure: FigIsolationWireframe,
  },
  {
    title: "Catches what slips",
    detail: "Turns messy emails and notes into clear tasks with deadlines.",
    Figure: FigGhostTaskWireframe,
  },
  {
    title: "Drafts in your voice",
    detail: "Writes grounded replies using only the active workspace’s docs.",
    Figure: FigSelfHostWireframe,
  },
] as const;

const TRUST_POINTS = [
  {
    title: "Strict separation",
    detail: "Docs, tasks, and drafts never cross between workspaces.",
    Figure: FigStrictSeparation,
  },
  {
    title: "Never trains AI",
    detail: "Your briefs, pricing, and notes stay strictly yours.",
    Figure: FigNeverTrainsAi,
  },
  {
    title: "Human in control",
    detail: "AI suggests and drafts; nothing sends without your click.",
    Figure: FigHumanInControl,
  },
] as const;

const IT_SECURITY_SPECS = [
  {
    label: "Database isolation",
    file: "rls.sql",
    value: "PostgreSQL Row Level Security (auth.uid()) on every table.",
    code: (
      <>
        <span className="text-[#c678dd]">CREATE POLICY</span>{" "}
        <span className="text-[#98c379]">&quot;tenant_iso&quot;</span>{" "}
        <span className="text-[#c678dd]">ON</span>{" "}
        <span className="text-[#e5c07b]">tasks</span>
        {"\n"}
        <span className="text-[#c678dd]">USING</span>{" "}
        <span className="text-[#abb2bf]">(</span>
        <span className="text-[#61afef]">auth.uid</span>
        <span className="text-[#abb2bf]">() = </span>
        <span className="text-[#e06c75]">user_id</span>
        <span className="text-[#abb2bf]">);</span>
      </>
    ),
  },
  {
    label: "Authentication",
    file: "server.ts",
    value: "Server-verified JWT sessions with zero service_role bypass.",
    code: (
      <>
        <span className="text-[#c678dd]">const</span>{" "}
        <span className="text-[#abb2bf]">{"{ "}</span>
        <span className="text-[#e06c75]">user</span>
        <span className="text-[#abb2bf]">{" } = "}</span>
        <span className="text-[#c678dd]">await</span>{" "}
        <span className="text-[#61afef]">getUser</span>
        <span className="text-[#abb2bf]">();</span>
        {"\n"}
        <span className="text-[#c678dd]">if</span>{" "}
        <span className="text-[#abb2bf]">(!</span>
        <span className="text-[#e06c75]">user</span>
        <span className="text-[#abb2bf]">) </span>
        <span className="text-[#c678dd]">return</span>{" "}
        <span className="text-[#e5c07b]">json</span>
        <span className="text-[#abb2bf]">(</span>
        <span className="text-[#d19a66]">401</span>
        <span className="text-[#abb2bf]">);</span>
      </>
    ),
  },
  {
    label: "Self-host ready",
    file: "Dockerfile",
    value: "Standalone Docker build for VPS, private VPC, or On-Premise.",
    code: (
      <>
        <span className="text-[#c678dd]">FROM</span>{" "}
        <span className="text-[#e5c07b]">node:22-alpine</span>
        {"\n"}
        <span className="text-[#c678dd]">COPY</span>{" "}
        <span className="text-[#98c379]">.next/standalone</span>{" "}
        <span className="text-[#abb2bf]">./</span>
        {"\n"}
        <span className="text-[#c678dd]">CMD</span>{" "}
        <span className="text-[#abb2bf]">[</span>
        <span className="text-[#98c379]">&quot;node&quot;</span>
        <span className="text-[#abb2bf]">, </span>
        <span className="text-[#98c379]">&quot;server.js&quot;</span>
        <span className="text-[#abb2bf]">]</span>
      </>
    ),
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
            <SmoothNavLink
              href="#how-it-works"
              className="transition-colors duration-150 hover:text-foreground"
            >
              How it works
            </SmoothNavLink>
            <SmoothNavLink
              href="#use-cases"
              className="transition-colors duration-150 hover:text-foreground"
            >
              Use cases
            </SmoothNavLink>
            <SmoothNavLink
              href="#privacy"
              className="transition-colors duration-150 hover:text-foreground"
            >
              Privacy
            </SmoothNavLink>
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
        <section id="how-it-works" className="scroll-mt-16 border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 py-24">
            <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
              Three ideas. One calm workspace.
            </h2>

            <div className="grid grid-cols-1 border-t border-l border-border md:grid-cols-3">
              {PILLARS.map((item) => {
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

        {/* 3. Use Cases — 4 Vertical Persona Cards */}
        <section id="use-cases" className="scroll-mt-16 border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 py-24">
            <div className="flex max-w-xl flex-col gap-2">
              <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
                Built for solo work and teams
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Every role gets its own workspaces, vault docs, and workflow.
              </p>
            </div>

            <PersonaCardsGrid />
          </div>
        </section>

        {/* 4. Privacy by Default — 3 Adjacent Bespoke Figures + Collapsed IT Specs */}
        <section id="privacy" className="scroll-mt-16 border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 py-24">
            <div className="flex max-w-xl flex-col gap-2">
              <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
                Private by default
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Your client work stays confidential from day one.
              </p>
            </div>

            <div className="grid grid-cols-1 border-t border-l border-border md:grid-cols-3">
              {TRUST_POINTS.map((item) => {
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

              {/* Always-visible IT & Security row with VS Code syntax-highlighted snippets */}
              {IT_SECURITY_SPECS.map((spec) => (
                <div
                  key={spec.label}
                  className="flex flex-col justify-between gap-4 border-r border-b border-border bg-card/30 p-7 transition-colors duration-150 hover:bg-card/60"
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-foreground">
                        {spec.label}
                      </span>
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {spec.file}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {spec.value}
                    </p>
                  </div>

                  <pre className="overflow-x-auto rounded-lg border border-white/[0.07] bg-[#090a0d] p-3 font-mono text-[11px] leading-relaxed">
                    <code>{spec.code}</code>
                  </pre>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Closing CTA — Centered Hero-Scale Finale */}
        <section className="mx-auto w-full max-w-6xl px-6 py-20 lg:py-24">
          <div className="flex flex-col items-center gap-6 text-center">
            <h2 className="max-w-3xl text-balance text-4xl font-medium tracking-[-0.03em] text-foreground sm:text-5xl lg:text-[56px] lg:leading-[1.06]">
              Your work, in one calm place.
              <br />
              <span className="text-muted-foreground">
                Ready in 60 seconds.
              </span>
            </h2>
            <div className="flex flex-wrap items-center justify-center gap-3">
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
                className={cn(
                  buttonVariants({
                    variant: "outline",
                    size: "lg",
                    className: "h-11 px-6 text-sm font-medium",
                  }),
                  "press-tactile"
                )}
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
            <SmoothNavLink
              href="#how-it-works"
              className="transition-colors hover:text-foreground"
            >
              How it works
            </SmoothNavLink>
            <SmoothNavLink
              href="#use-cases"
              className="transition-colors hover:text-foreground"
            >
              Use cases
            </SmoothNavLink>
            <SmoothNavLink
              href="#privacy"
              className="transition-colors hover:text-foreground"
            >
              Privacy
            </SmoothNavLink>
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
