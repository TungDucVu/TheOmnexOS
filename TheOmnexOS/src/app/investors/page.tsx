import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  DifferentiationVisualGrid,
  FragmentationDiagram,
  GtmExpansionMap,
  IntelligenceAdvantageGrid,
  OmnexArchitectureDiagram,
} from "@/components/marketing/investor-visuals";
import { SiteFooter, SiteHeader } from "@/components/marketing/site-chrome";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Investors · The Omnex",
  description:
    "Investor presentation for The Omnex (Omnex OS): building the Proactive AI Operating System for modern work.",
};

const SNAPSHOT_ITEMS = [
  { label: "Company", value: "The Omnex" },
  { label: "Product", value: "Omnex OS" },
  { label: "Category", value: "AI Operating System" },
  { label: "Stage", value: "Pre-Seed" },
  { label: "Location", value: "[Insert HQ]" },
] as const;

const SAAS_PROGRESSION = [
  {
    tier: "Free",
    role: "Individual adoption",
    detail: "Accessible entry point to experience the core Omnex workspace.",
    step: 1,
  },
  {
    tier: "Pro",
    role: "Personal productivity",
    detail: "Expanded workspaces, personal knowledge, and proactive AI.",
    step: 2,
  },
  {
    tier: "Team / Business",
    role: "Collaborative intelligence",
    detail: "Shared Brain Vaults, multi-workspace ops, and workflow automation.",
    step: 3,
  },
  {
    tier: "Enterprise",
    role: "Organizational intelligence",
    detail: "Custom integrations, security controls, and complex workflows.",
    step: 4,
  },
] as const;

const ROADMAP_PHASES = [
  {
    phase: "Foundation",
    status: "Active MVP",
    statusClass: "border-[#4cc38a]/35 bg-[#4cc38a]/10 text-[#4cc38a]",
    dotClass: "bg-[#4cc38a]",
    items: [
      {
        label: "Built",
        text: "Isolated workspace model, Brain Vault notes/docs, Ghost Task extraction & voice-matched drafting MVP",
      },
      {
        label: "Built",
        text: "Product information architecture & investor presentation",
      },
      {
        label: "In progress",
        text: "Expanded onboarding flows & Personal / Company Brain UX",
      },
    ],
  },
  {
    phase: "Next",
    status: "In Progress",
    statusClass: "border-primary/40 bg-primary/15 text-primary",
    dotClass: "bg-primary",
    items: [
      {
        label: "In progress",
        text: "Proactive commitment tracking & Context-Aware Nudges",
      },
      {
        label: "Planned",
        text: "Native tool integrations (Google Workspace, Microsoft 365, Slack, Notion)",
      },
      {
        label: "Planned",
        text: "Adaptive team workflow automation (OmniFlow Suite)",
      },
    ],
  },
  {
    phase: "Long-Term",
    status: "Planned",
    statusClass: "border-border bg-white/[0.03] text-muted-foreground",
    dotClass: "bg-muted-foreground/60",
    items: [
      {
        label: "Planned",
        text: "Local-first & Private Vault storage options",
      },
      {
        label: "Planned",
        text: "Voice-first & mobile-first assistant experiences",
      },
      {
        label: "Planned",
        text: "Playbook & Micro-Agent Marketplace + enterprise RBAC / SOC 2",
      },
    ],
  },
] as const;

const FOUNDERS = [
  {
    name: "Quoc Anh (Rooney) Nguyen",
    role: "Co-Founder & CEO",
    photo: "/team/ceo-quoc-anh-nguyen.jpg",
    linkedin: "https://www.linkedin.com/in/quoc-anh-rooney/",
  },
  {
    name: "Duc Tung Vu",
    role: "Co-Founder & CTO",
    photo: "/team/cto-duc-tung-vu.jpg",
    linkedin: "https://www.linkedin.com/in/tung-duc-vu-63a693318/",
  },
] as const;

export default function InvestorsPage() {
  return (
    <div className="relative flex min-h-full flex-col bg-background text-foreground">
      {/* Volumetric Animated Omnex Violet Beam starting from top: 0 behind the frosted header */}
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
        {/* 01. HERO — VISUAL PRODUCT SHOWCASE */}
        <section
          id="overview"
          className="relative scroll-mt-20 overflow-hidden border-b border-border"
        >

          <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 pt-16 pb-14 sm:gap-12 sm:px-6 sm:pt-24 sm:pb-16 lg:pt-32 lg:pb-20">
            <div className="mx-auto flex max-w-3xl flex-col items-center gap-5 text-center">
              <h1 className="animate-hero-enter text-balance text-[34px] leading-[1.08] font-medium tracking-[-0.03em] text-foreground sm:text-5xl lg:text-[54px] lg:leading-[1.06]">
                Building the Proactive AI Operating System for Modern Work.
              </h1>

              <p
                style={{ animationDelay: "100ms" }}
                className="animate-hero-enter max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base"
              >
                The Omnex connects fragmented tools, conversations, and
                institutional knowledge into a single operating layer, moving
                individuals and teams from passive AI prompts to coordinated
                execution.
              </p>

              <div
                style={{ animationDelay: "200ms" }}
                className="animate-hero-enter flex w-full max-w-xs flex-col items-center justify-center gap-3 pt-1 sm:w-auto sm:max-w-none sm:flex-row"
              >
                <a
                  href="#investor-access"
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "cta-bone h-10 w-full px-5 text-sm font-medium sm:w-auto"
                  )}
                >
                  Request Investor Deck
                </a>
                <a
                  href="#investor-access"
                  className={cn(
                    buttonVariants({
                      variant: "outline",
                      size: "lg",
                      className: "h-10 w-full px-5 text-sm font-medium sm:w-auto",
                    }),
                    "press-tactile"
                  )}
                >
                  Book an Investor Conversation
                </a>
              </div>
            </div>

            {/* Compact Secondary Investor Snapshot Bar */}
            <dl
              style={{ animationDelay: "300ms" }}
              className="animate-hero-enter grid grid-cols-2 border-t border-l border-border sm:grid-cols-3 lg:grid-cols-5"
            >
              {SNAPSHOT_ITEMS.map((item) => (
                <div
                  key={item.label}
                  className="flex flex-col gap-0.5 border-r border-b border-border bg-card/30 px-4 py-3 last:col-span-2 sm:last:col-span-1"
                >
                  <dt className="font-mono text-[10px] text-muted-foreground">
                    {item.label}
                  </dt>
                  <dd className="text-xs font-medium text-foreground">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* 02. PROBLEM & WHY NOW — VISUALIZE FRAGMENTATION */}
        <section id="problem" className="scroll-mt-28 border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-14 sm:gap-10 sm:px-6 sm:py-16 lg:py-20">
            <div className="flex max-w-2xl flex-col gap-2">
              <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
                Work has evolved. The way we manage it hasn&rsquo;t.
              </h2>
            </div>

            <FragmentationDiagram />

            <div className="grid grid-cols-1 gap-6 border-t border-border pt-6 lg:grid-cols-12">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 lg:col-span-8">
                <div className="flex flex-col gap-1">
                  <h3 className="text-sm font-medium text-foreground">
                    Fragmented Knowledge
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Context lives across disconnected apps, forcing manual
                    reconstruction for every client or project.
                  </p>
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="text-sm font-medium text-foreground">
                    Manual Coordination
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Teams lose hours updating tools, chasing follow-ups, and
                    repeating operational work.
                  </p>
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="text-sm font-medium text-foreground">
                    Reactive AI
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Today&rsquo;s assistants wait for prompts instead of
                    maintaining persistent workspace context.
                  </p>
                </div>
              </div>

              <div className="flex items-center border-l-2 border-primary pl-4 lg:col-span-4">
                <p className="text-xs font-medium leading-relaxed text-foreground">
                  The next evolution of work software will not be another
                  isolated app. It will be an operating layer that understands
                  work across applications.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 03. PRODUCT — OMNEX ARCHITECTURE (CENTERPIECE SECTION) */}
        <section id="product" className="scroll-mt-28 border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-16 sm:gap-10 sm:px-6 sm:py-24 lg:py-28">
            <div className="flex max-w-2xl flex-col gap-2">
              <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
                One intelligent operating system. Every way of working.
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Omnex OS unifies Personal Brain and Company Brain contexts above
                a modular enterprise capability layer.
              </p>
            </div>

            <OmnexArchitectureDiagram />
          </div>
        </section>

        {/* 04. THE INTELLIGENCE ADVANTAGE — FROM CONTEXT TO COMPETITIVE EDGE */}
        <section className="border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-14 sm:gap-10 sm:px-6 sm:py-20 lg:py-24">
            <div className="flex max-w-2xl flex-col gap-2">
              <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
                From context to competitive edge.
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Three compounding capabilities turn everyday operational context
                into defensible execution speed.
              </p>
            </div>

            <IntelligenceAdvantageGrid />
          </div>
        </section>

        {/* 05. DIFFERENTIATION — 4 VISUAL PILLARS */}
        <section className="border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-16 lg:py-20">
            <div className="flex max-w-2xl flex-col gap-2">
              <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
                Intelligence should understand the workspace, not just the
                prompt.
              </h2>
            </div>

            <DifferentiationVisualGrid />
          </div>
        </section>

        {/* 06. MARKET & GTM — CUSTOMER EXPANSION MAP */}
        <section id="market" className="scroll-mt-28 border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-16 lg:py-20">
            <div className="flex max-w-2xl flex-col gap-2">
              <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
                Start with the individual. Expand into the organization.
              </h2>
            </div>

            <GtmExpansionMap />
          </div>
        </section>

        {/* 07. BUSINESS MODEL — REVENUE ARCHITECTURE */}
        <section className="border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-16 lg:py-20">
            <div className="flex max-w-2xl flex-col gap-2">
              <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
                A scalable model built around how people work.
              </h2>
            </div>

            <div className="grid grid-cols-2 border-t border-l border-border lg:grid-cols-4">
              {SAAS_PROGRESSION.map((item) => (
                <div
                  key={item.tier}
                  className="flex min-w-0 flex-col justify-between gap-4 border-r border-b border-border bg-card/30 p-4 transition-colors duration-150 hover:bg-card/60 sm:gap-5 sm:p-6"
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] text-primary">
                        0{item.step}
                      </span>
                      <div className="flex items-end gap-0.5" aria-hidden="true">
                        {[1, 2, 3, 4].map((bar) => (
                          <span
                            key={bar}
                            style={{ height: `${bar * 3 + 4}px` }}
                            className={cn(
                              "w-1 rounded-full",
                              bar <= item.step ? "bg-primary" : "bg-white/10"
                            )}
                          />
                        ))}
                      </div>
                    </div>
                    <h3 className="text-base font-medium text-foreground">
                      {item.tier}
                    </h3>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {item.role}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>

            {/* Clearly Labeled Future Extensions */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-1.5 rounded-lg border border-dashed border-border bg-card/20 p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-medium text-foreground">
                    Usage-Based AI Execution
                  </h3>
                  <span className="rounded border border-border bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                    Future extension
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Flexible usage-based pricing for high-volume AI workflows and
                  execution.
                </p>
              </div>

              <div className="flex flex-col gap-1.5 rounded-lg border border-dashed border-border bg-card/20 p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-medium text-foreground">
                    Playbook &amp; Micro-Agent Marketplace
                  </h3>
                  <span className="rounded border border-border bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                    Future extension
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Ecosystem where domain experts publish and monetize workflow
                  playbooks and specialized agents.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 08. TRACTION & ROADMAP — HONEST CODEBASE-VERIFIED TIMELINE */}
        <section id="roadmap" className="scroll-mt-28 border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-16 lg:py-20">
            <div className="flex max-w-2xl flex-col gap-2">
              <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
                Building toward a new operating layer for work.
              </h2>
            </div>

            <div className="relative grid grid-cols-1 gap-6 md:grid-cols-3">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-4 right-12 left-12 hidden h-px bg-border md:block"
              />

              {ROADMAP_PHASES.map((col) => (
                <div key={col.phase} className="relative flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <span className="relative z-10 flex size-8 items-center justify-center rounded-full border border-border bg-background">
                      <span
                        className={cn("size-2 rounded-full", col.dotClass)}
                      />
                    </span>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-medium text-foreground">
                        {col.phase}
                      </h3>
                      <span
                        className={cn(
                          "rounded border px-1.5 py-0.5 font-mono text-[10px]",
                          col.statusClass
                        )}
                      >
                        {col.status}
                      </span>
                    </div>
                  </div>

                  <ul className="flex flex-1 flex-col gap-3 rounded-lg border border-border bg-card/30 p-5 text-xs leading-relaxed text-foreground/85">
                    {col.items.map((item) => (
                      <li
                        key={item.text}
                        className="flex flex-col gap-1 border-b border-border/60 pb-2.5 last:border-b-0 last:pb-0"
                      >
                        <span
                          className={cn(
                            "w-fit font-mono text-[10px]",
                            item.label === "Built"
                              ? "text-[#4cc38a]"
                              : item.label === "In progress"
                                ? "text-primary"
                                : "text-muted-foreground"
                          )}
                        >
                          {item.label}
                        </span>
                        <span>{item.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <p className="font-mono text-[11px] text-muted-foreground">
              Verified milestone dates: [Insert confirmed launch dates and
              current priorities]
            </p>
          </div>
        </section>

        {/* 09. FOUNDING TEAM — EDITORIAL TYPOGRAPHIC PROFILES */}
        <section id="team" className="scroll-mt-28 border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-14 sm:gap-10 sm:px-6 sm:py-16 lg:py-20">
            <div className="flex max-w-2xl flex-col gap-2">
              <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
                Built by hands-on builders.
              </h2>
            </div>

            <div className="grid w-full max-w-[580px] grid-cols-1 gap-5 sm:grid-cols-2">
              {FOUNDERS.map((founder) => (
                <a
                  key={founder.role}
                  href={founder.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${founder.name}, ${founder.role} on LinkedIn`}
                  className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card/30 transition-colors duration-200 hover:border-white/[0.18] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                >
                  <div className="relative aspect-square w-full overflow-hidden bg-[#0e0f14]">
                    <Image
                      src={founder.photo}
                      alt={founder.name}
                      fill
                      sizes="(max-width: 640px) 100vw, 290px"
                      className="object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-3.5">
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <h3 className="truncate text-sm font-medium tracking-[-0.015em] text-foreground">
                        {founder.name}
                      </h3>
                      <span className="font-mono text-[11px] text-primary">
                        {founder.role}
                      </span>
                    </div>
                    <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-md border border-border bg-white/[0.02] text-muted-foreground transition-colors duration-150 group-hover:border-primary/40 group-hover:text-foreground">
                      <ArrowUpRight
                        className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        strokeWidth={1.6}
                      />
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* 10. INVESTOR ACCESS (Asset 2 Closing Prism Backdrop) */}
        <section
          id="investor-access"
          className="relative scroll-mt-28 overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[440px] opacity-40"
          >
            <Image
              src="/brand/omnex-investor-beam.gif"
              alt=""
              fill
              unoptimized
              className="object-cover object-center mix-blend-screen"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background" />
          </div>

          <div className="relative mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 px-4 py-16 sm:gap-12 sm:px-6 sm:py-24 lg:grid-cols-12">
            <div className="flex flex-col justify-between gap-8 lg:col-span-5">
              <div className="flex flex-col gap-4">
                <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
                  Backing the next evolution of work.
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  We welcome conversations with early-stage angels, pre-seed
                  funds, and strategic partners aligned with the shift from
                  passive tools to proactive operating systems.
                </p>
              </div>

              <div className="flex flex-col gap-2.5 border-t border-border pt-5 text-xs">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-muted-foreground">
                    Investor Contact
                  </span>
                  <a
                    href="mailto:sale@theomnexlabs.com"
                    className="text-foreground transition-colors hover:text-primary"
                  >
                    sale@theomnexlabs.com
                  </a>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-muted-foreground">
                    Pitch Deck
                  </span>
                  <span className="text-foreground">
                    Available upon request
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 pt-1">
                  <span className="font-mono text-muted-foreground">
                    Live Product
                  </span>
                  <Link
                    href="/workspace"
                    className="font-medium text-primary transition-opacity hover:opacity-80"
                  >
                    Open workspace
                  </Link>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-6 rounded-xl border border-border bg-card/30 p-6 sm:p-8 lg:col-span-7">
              <div className="flex flex-col gap-3">
                <h3 className="text-lg font-medium tracking-[-0.015em] text-foreground">
                  Request the investor deck or schedule a founder call
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  All investor inquiries, deck requests, and partnership
                  conversations are routed directly to our founding team through
                  our dedicated Contact page.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/contact#contact-form"
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "cta-bone h-10 px-5 text-sm font-medium"
                  )}
                >
                  Go to Contact form
                </Link>
                <Link
                  href="/workspace"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-10 px-5 text-sm font-medium"
                  )}
                >
                  Try live workspace
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
