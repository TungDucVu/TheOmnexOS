import Image from "next/image";
import Link from "next/link";
import { HowItWorksStage } from "@/components/marketing/how-it-works-stage";
import { IntegrationEcosystem } from "@/components/marketing/integration-ecosystem";
import { InteractiveSandbox } from "@/components/marketing/interactive-sandbox";
import { PersonaCardsGrid } from "@/components/marketing/persona-cards";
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

const PILLARS = [
  {
    title: "Private per workspace",
    detail: "Each client or team stays sealed, with zero mixed context or leaks.",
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

export default function HomePage() {
  return (
    <div className="relative flex min-h-full flex-col bg-background text-foreground">
      {/* Volumetric Omnex Violet Hero Beam starting from top: 0 behind the frosted header */}
      <div
        aria-hidden="true"
        className="animate-beam-reveal pointer-events-none absolute inset-x-0 top-0 z-0 h-[624px] overflow-hidden opacity-65"
      >
        <Image
          src="/brand/omnex-investor-beam.gif"
          alt=""
          fill
          priority
          unoptimized
          className="object-cover object-top mix-blend-screen"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/35 to-background" />
      </div>

      <SiteHeader />

      <main className="relative z-10 flex-1">
        {/* 1. Hero + The Single Interactive Showcase */}
        <section className="relative overflow-hidden border-b border-border">
          <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 pt-20 pb-16 sm:gap-12 sm:px-6 sm:pt-28 sm:pb-20 lg:pt-60 lg:pb-28">
            <div className="flex flex-col gap-5 sm:gap-6">
              <h1 className="animate-hero-enter max-w-3xl text-balance text-[34px] leading-[1.08] font-medium tracking-[-0.03em] text-foreground sm:text-5xl lg:text-[56px] lg:leading-[1.06]">
                One proactive brain. Zero missed work.
              </h1>

              <div
                style={{ animationDelay: "100ms" }}
                className="animate-hero-enter flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
              >
                <p className="max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-lg">
                  Keep every client or team in a private workspace, catch missed
                  promises, and draft replies in your voice.
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/signup"
                    className={cn(
                      buttonVariants({ size: "lg" }),
                      "cta-bone h-10 flex-1 px-5 text-sm font-medium sm:flex-none"
                    )}
                  >
                    Sign up
                  </Link>
                  <Link
                    href="/workspace"
                    className={cn(
                      buttonVariants({
                        variant: "outline",
                        size: "lg",
                        className:
                          "h-10 flex-1 px-5 text-sm font-medium sm:flex-none",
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
              style={{ animationDelay: "200ms" }}
              className="animate-hero-enter"
            >
              <InteractiveSandbox />
            </div>
          </div>
        </section>

        {/* 2. Core Principles — 3 Quiet Isometric Columns */}
        <section id="three-ideas" className="scroll-mt-16 border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-14 sm:gap-12 sm:px-6 sm:py-20 lg:py-24">
            <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
              Three ideas. One calm workspace.
            </h2>

            <div className="grid grid-cols-1 border-t border-l border-border md:grid-cols-3">
              {PILLARS.map((item) => {
                const Figure = item.Figure;
                return (
                  <div
                    key={item.title}
                    className="group flex flex-col justify-between gap-6 border-r border-b border-border bg-card/30 p-6 transition-colors duration-150 hover:bg-card/60 sm:gap-8 sm:p-8"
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

        {/* 3. How Omnex Works — 5:7 Split-Screen Interactive Walkthrough */}
        <section id="how-it-works" className="scroll-mt-16 border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-14 sm:gap-12 sm:px-6 sm:py-20 lg:py-24">
            <div className="flex max-w-xl flex-col gap-2">
              <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
                How Omnex works
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Follow one client thread from arrival to approved reply.
              </p>
            </div>

            <HowItWorksStage />
          </div>
        </section>

        {/* 3. Use Cases — 4 Vertical Persona Cards */}
        <section id="use-cases" className="scroll-mt-16 border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-14 sm:gap-12 sm:px-6 sm:py-20 lg:py-24">
            <div className="flex max-w-xl flex-col gap-2">
              <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
                One brain. Different ways of working.
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Every role gets its own workspaces, vault docs, and workflow.
              </p>
            </div>

            <PersonaCardsGrid />
          </div>
        </section>

        {/* 5. Integration Ecosystem — Connected Workspace Without Migration */}
        <section id="integrations" className="scroll-mt-16 border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-14 sm:gap-12 sm:px-6 sm:py-20 lg:py-24">
            <div className="flex max-w-xl flex-col gap-2">
              <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
                Keep your tools. Add the brain.
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Bring your existing tools and knowledge into Omnex. Connect the
                context around your work without rebuilding your entire
                workflow.
              </p>
            </div>

            <IntegrationEcosystem />
          </div>
        </section>

        {/* 6. Privacy by Default — 3 Adjacent Bespoke Figures */}
        <section id="privacy" className="scroll-mt-16">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-14 sm:gap-12 sm:px-6 sm:py-20 lg:py-24">
            <div className="flex max-w-xl flex-col gap-2">
              <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
                Intelligent by design. Private by default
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
                    className="group flex flex-col justify-between gap-6 border-r border-b border-border bg-card/30 p-6 transition-colors duration-150 hover:bg-card/60 sm:gap-8 sm:p-8"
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

        {/* 5. Closing CTA — Centered Hero-Scale Finale */}
        <section className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-60"
          >
            <Image
              src="/brand/omnex-investor-beam.gif"
              alt=""
              fill
              unoptimized
              className="object-cover object-center mix-blend-screen"
            />
            <div className="absolute inset-0 bg-[linear-gradient(to_bottom,var(--background)_0%,transparent_30%,transparent_70%,var(--background)_100%)]" />
          </div>

          <div className="relative mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:py-28">
            <div className="flex flex-col items-center gap-6 text-center">
              <h2 className="max-w-3xl text-balance text-[32px] leading-[1.1] font-medium tracking-[-0.03em] text-foreground sm:text-5xl lg:text-[56px] lg:leading-[1.06]">
                Your work, in one calm place.
                <br />
                <span className="text-muted-foreground">
                  Ready in 60 seconds.
                </span>
              </h2>
              <div className="flex w-full max-w-xs flex-col items-center justify-center gap-3 sm:w-auto sm:max-w-none sm:flex-row">
                <Link
                  href="/signup"
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "cta-bone h-11 w-full px-6 text-sm font-medium sm:w-auto"
                  )}
                >
                  Sign up
                </Link>
                <Link
                  href="/workspace"
                  className={cn(
                    buttonVariants({
                      variant: "outline",
                      size: "lg",
                      className: "h-11 w-full px-6 text-sm font-medium sm:w-auto",
                    }),
                    "press-tactile"
                  )}
                >
                  Open workspace
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter hideTopBorder />
    </div>
  );
}
