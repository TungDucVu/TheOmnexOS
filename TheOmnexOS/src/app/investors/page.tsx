import type { Metadata } from "next";
import Link from "next/link";
import { InvestorInquiryForm } from "@/components/marketing/investor-inquiry-form";
import { SiteFooter, SiteHeader } from "@/components/marketing/site-chrome";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Investors · The Omnex",
  description:
    "Investor overview for The Omnex (Omnex OS) — building the Proactive AI Operating System for modern work.",
};

const INVESTOR_SNAPSHOT = [
  { label: "Company", value: "The Omnex" },
  { label: "Product", value: "Omnex OS" },
  { label: "Category", value: "AI Operating System" },
  {
    label: "Focus",
    value: "Personal Intelligence · Company Intelligence · Workflow Automation",
  },
  { label: "Stage", value: "Pre-Seed" },
  {
    label: "Location",
    value: "[Insert company headquarters / operating location]",
  },
] as const;

const PROBLEM_PILLARS = [
  {
    title: "Fragmented Knowledge",
    detail:
      "Critical information is scattered across applications, conversations, and documents. Understanding a client, project, or organization often requires manually reconstructing context from multiple sources.",
  },
  {
    title: "Manual Coordination",
    detail:
      "Teams spend valuable time updating systems, chasing follow-ups, transferring information, and repeating operational processes that could be handled more intelligently.",
  },
  {
    title: "Reactive AI",
    detail:
      "Most AI assistants operate on demand. They answer questions and generate content when prompted, but the opportunity extends further: understanding ongoing work, recognizing what matters, and helping people take the next step.",
  },
] as const;

const PRODUCT_ENVIRONMENTS = [
  {
    title: "Personal Brain",
    summary:
      "A second brain for freelancers, solopreneurs, creators, and independent professionals.",
    bullets: [
      "Organize knowledge, documents, and project context.",
      "Manage multiple clients and projects through isolated workspaces.",
      "Preserve individual working preferences, expertise, and writing style.",
      "Transform accumulated knowledge into useful content and actions.",
    ],
  },
  {
    title: "Company Brain",
    summary:
      "An intelligent knowledge and operating layer for businesses and teams.",
    bullets: [
      "Connect internal information and organizational knowledge.",
      "Make operational processes easier to understand and manage.",
      "Support team coordination and workflow automation.",
      "Provide visibility into business operations and performance.",
    ],
  },
] as const;

const ARCHITECTURE_MODULES = [
  {
    name: "Nexus Enterprise",
    subtitle: "Business Command Center",
    detail:
      "A centralized operational dashboard designed to provide visibility into organizational health, business goals, and team performance.",
  },
  {
    name: "OmniFlow Suite",
    subtitle: "Workflow Automation",
    detail:
      "An automation layer designed to connect operational processes and adapt workflows to how teams actually work.",
  },
  {
    name: "Core Shield",
    subtitle: "Security Infrastructure",
    detail:
      "A security architecture focused on data protection and role-based access control, designed to support enterprise requirements.",
  },
  {
    name: "Data Horizon",
    subtitle: "Business Intelligence",
    detail:
      "An analytics application designed to help organizations understand performance, revenue funnels, campaign effectiveness, and operational trends.",
  },
] as const;

const WORKFLOW_CAPABILITIES = [
  {
    number: "01",
    title: "Connect",
    detail:
      "Bring together the applications, documents, conversations, and information that shape individual and organizational work.",
  },
  {
    number: "02",
    title: "Understand",
    detail:
      "Organize information into contextual workspaces, connecting knowledge to the relevant clients, projects, people, and teams.",
  },
  {
    number: "03",
    title: "Anticipate",
    detail:
      "Use contextual intelligence to identify important information, recognize commitments, surface relevant reminders, and detect work that may otherwise be overlooked.",
  },
  {
    number: "04",
    title: "Execute",
    detail:
      "Translate context into actionable tasks, prepared responses, insights, and automated workflows — while keeping people in control of important decisions.",
  },
] as const;

const PROACTIVE_PILLARS = [
  {
    title: "Ghost Task Detector",
    detail:
      "Identify commitments hidden in everyday conversations — such as promised deliverables, follow-ups, or pending actions — and help turn them into tracked tasks and prepared responses.",
  },
  {
    title: "Context-Aware Nudges",
    detail:
      "Surface relevant information at the right moment, helping users prepare for meetings, recognize upcoming obligations, and act with the context they need.",
  },
] as const;

const DIFFERENTIATORS = [
  {
    number: "01",
    title: "Multi-Workspace Intelligence",
    detail:
      "Work is rarely confined to a single project or organization. Omnex is designed to maintain distinct contexts across clients, projects, and teams — helping prevent information and working preferences from becoming mixed together.",
  },
  {
    number: "02",
    title: "Proactive, Context-Aware AI",
    detail:
      "Instead of relying exclusively on user prompts, Omnex is designed to recognize commitments, surface relevant information, and anticipate the next action required.",
  },
  {
    number: "03",
    title: "Adaptive Workflow Automation",
    detail:
      "Traditional automation often depends on predefined templates and rigid rules. Omnex aims to make workflows more context-aware by connecting operational knowledge with the way people and teams actually work.",
  },
  {
    number: "04",
    title: "Privacy-Conscious Architecture",
    detail:
      "As AI becomes more integrated into everyday work, control over information becomes increasingly important. Omnex is designed around workspace separation, controlled access, and a long-term direction toward private vault and local-first options.",
  },
] as const;

const MARKET_SEGMENTS = [
  {
    title: "Freelancers & Solopreneurs",
    detail:
      "Independent professionals managing multiple clients, projects, documents, and workflows who need a unified personal operating environment.",
  },
  {
    title: "Creators & Consultants",
    detail:
      "Knowledge-driven professionals who want to organize expertise, preserve their individual voice, and turn ideas into repeatable outputs.",
  },
  {
    title: "Agencies",
    detail:
      "Creative and technology agencies managing multiple clients, project briefs, campaigns, reporting, and distributed workflows.",
  },
  {
    title: "B2B Sales & Revenue Operations",
    detail:
      "Teams that need better visibility into customer context, sales pipelines, lead management, and cross-platform operations.",
  },
  {
    title: "Enterprise Organizations",
    detail:
      "Growing organizations seeking to connect internal knowledge, operational workflows, analytics, and customized AI capabilities.",
  },
] as const;

const GTM_PHASES = [
  {
    phase: "Phase 1",
    title: "Bottom-Up Adoption",
    detail:
      "Build adoption among freelancers, solopreneurs, creators, and small teams through accessible self-serve onboarding and a free entry point.",
  },
  {
    phase: "Phase 2",
    title: "Team Expansion",
    detail:
      "Expand into agencies, B2B sales, and operations teams through multi-workspace capabilities, shared knowledge, and workflow automation.",
  },
  {
    phase: "Phase 3",
    title: "Enterprise & Ecosystem",
    detail:
      "Develop enterprise integrations, customized AI agents, and a marketplace of specialized playbooks and micro-agents.",
  },
] as const;

const SAAS_TIERS = [
  {
    name: "Free",
    role: "Individual Adoption",
    detail:
      "An accessible entry point for individuals to organize their work and experience the core Omnex environment.",
  },
  {
    name: "Pro",
    role: "Personal Productivity",
    detail:
      "For freelancers, solopreneurs, creators, and professionals who need expanded workspace capabilities, personal knowledge management, and AI-powered assistance.",
  },
  {
    name: "Team / Business",
    role: "Collaborative Intelligence",
    detail:
      "For agencies and growing organizations that need shared knowledge, multi-workspace management, workflow automation, and team-level capabilities.",
  },
  {
    name: "Enterprise",
    role: "Organizational Intelligence",
    detail:
      "Customized solutions for organizations requiring advanced integrations, security controls, and complex operational workflows.",
  },
] as const;

const ADDITIONAL_REVENUE = [
  {
    title: "Usage-Based AI Execution",
    detail:
      "Flexible usage-based pricing for AI-intensive tasks, workflows, and execution capabilities.",
  },
  {
    title: "Playbook & Micro-Agent Marketplace",
    detail:
      "A future ecosystem where experts can create, distribute, and monetize specialized workflow playbooks and AI agents.",
  },
] as const;

const ROADMAP_STAGES = [
  {
    stage: "Foundation",
    subtitle: "Core Product Architecture",
    dotClass: "bg-[#4cc38a]",
    items: [
      "Omnex OS product vision and architecture.",
      "Personal Brain and Company Brain product concepts.",
      "Workspace-based knowledge organization.",
      "Core architecture spanning business intelligence, workflow automation, and security.",
      "Marketing website and product information architecture.",
    ],
  },
  {
    stage: "Next",
    subtitle: "Proactive Intelligence & Adoption",
    dotClass: "bg-primary",
    items: [
      "Expand contextual knowledge and workspace experiences.",
      "Develop proactive commitment detection and context-aware nudges.",
      "Improve onboarding and integrations.",
      "Expand workflow automation capabilities.",
      "Develop personal and team use cases.",
    ],
  },
  {
    stage: "Long-Term",
    subtitle: "Platform & Ecosystem",
    dotClass: "bg-muted-foreground/60",
    items: [
      "Local-first and private vault capabilities.",
      "Voice-first and mobile-first experiences.",
      "Playbook and micro-agent marketplace.",
      "Deeper enterprise integrations.",
      "Expanded business intelligence and organizational automation.",
    ],
  },
] as const;

const FOUNDERS = [
  {
    name: "[FOUNDER NAME]",
    role: "Co-Founder & CEO",
    bio: "[Insert verified professional background, relevant experience, commercial responsibilities, and role in building The Omnex.]",
  },
  {
    name: "Tung",
    role: "Co-Founder & CTO",
    bio: "[Insert verified technical background, engineering experience, AI system architecture responsibilities, and relevant projects.]",
  },
] as const;

const APPROACH_ITEMS = [
  "Product-led thinking.",
  "Full technical and commercial ownership.",
  "Lean execution and iterative development.",
  "Long-term focus on building scalable systems.",
] as const;

export default function InvestorsPage() {
  return (
    <div className="flex min-h-full flex-col bg-background text-foreground">
      <SiteHeader />

      <main className="flex-1">
        {/* 01. HERO — THE INVESTMENT THESIS */}
        <section className="relative overflow-hidden border-b border-border">
          <div
            aria-hidden="true"
            className="hero-violet-stage pointer-events-none absolute inset-0"
          />
          <div className="relative mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 px-6 pt-24 pb-20 lg:grid-cols-12 lg:items-start lg:pt-32 lg:pb-24">
            <div className="flex flex-col gap-6 lg:col-span-7">
              <span className="font-mono text-xs text-primary">
                01 · The Omnex · Investor overview · Pre-Seed
              </span>

              <h1 className="text-balance text-4xl font-medium tracking-[-0.03em] text-foreground sm:text-5xl lg:leading-[1.08]">
                Building the Proactive AI Operating System for Modern Work.
              </h1>

              <div className="flex max-w-2xl flex-col gap-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                <p>
                  Work is fragmented across applications, conversations,
                  documents, and disconnected workflows. The Omnex is building
                  an intelligent operating layer that connects this context,
                  understands how people and organizations work, and helps turn
                  information into meaningful action.
                </p>
                <p>
                  Our vision is to move work beyond passive AI assistance —
                  toward a future where intelligence is embedded directly into
                  the way individuals and teams operate.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="#investor-access"
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "cta-bone h-10 px-5 text-sm font-medium"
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
                      className: "h-10 px-5 text-sm font-medium",
                    }),
                    "press-tactile"
                  )}
                >
                  Book an Investor Conversation
                </a>
              </div>
            </div>

            {/* Right: Institutional Investor Snapshot Ledger */}
            <aside className="flex flex-col border border-border bg-card/40 lg:col-span-5">
              <div className="flex items-center justify-between border-b border-border bg-card/50 px-5 py-3">
                <span className="text-xs font-medium text-foreground">
                  Investor Snapshot
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#4cc38a]">
                  <span className="size-1.5 rounded-full bg-[#4cc38a]" />
                  Pre-Seed
                </span>
              </div>
              <dl className="flex flex-col divide-y divide-border">
                {INVESTOR_SNAPSHOT.map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-12 gap-3 px-5 py-3 text-xs"
                  >
                    <dt className="col-span-4 font-mono text-muted-foreground">
                      {row.label}
                    </dt>
                    <dd className="col-span-8 leading-relaxed text-foreground/90">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </aside>
          </div>
        </section>

        {/* 02. THE PROBLEM & WHY NOW */}
        <section className="border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 py-24">
            <div className="flex max-w-2xl flex-col gap-3">
              <span className="font-mono text-xs text-primary">
                02 · The Problem &amp; Why Now
              </span>
              <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
                Work has evolved. The way we manage it hasn&rsquo;t.
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Modern work depends on an expanding ecosystem of tools — email,
                messaging, calendars, documents, CRMs, and project management
                platforms. While each application manages a part of the
                workflow, the context connecting them remains fragmented.
              </p>
            </div>

            <div className="grid grid-cols-1 border-t border-l border-border md:grid-cols-3">
              {PROBLEM_PILLARS.map((item) => (
                <div
                  key={item.title}
                  className="flex flex-col gap-2.5 border-r border-b border-border bg-card/30 p-7 transition-colors duration-150 hover:bg-card/60"
                >
                  <h3 className="text-base font-medium text-foreground">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>

            {/* Why Now Editorial Band */}
            <div className="grid grid-cols-1 gap-8 border border-border bg-card/25 p-7 lg:grid-cols-12 lg:p-8">
              <div className="flex flex-col gap-3 lg:col-span-7">
                <h3 className="text-base font-medium text-foreground">
                  Why Now
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Advances in large language models, contextual reasoning, and
                  AI agent architectures are creating new possibilities for
                  software to understand information across different sources
                  and support increasingly complex workflows.
                </p>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  At the same time, individuals and organizations are adopting
                  more digital tools than ever — increasing the need for an
                  intelligent layer that connects them.
                </p>
              </div>
              <div className="flex items-center border-t border-border pt-6 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
                <p className="border-l-2 border-primary pl-4 text-sm font-medium leading-relaxed text-foreground">
                  We believe the next evolution of work software will not be
                  another isolated application. It will be an operating layer
                  that understands the work happening across applications.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 03. THE PRODUCT — OMNEX OS */}
        <section className="border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 py-24">
            <div className="flex max-w-2xl flex-col gap-3">
              <span className="font-mono text-xs text-primary">
                03 · The Product — Omnex OS
              </span>
              <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
                One intelligent operating system. Every way of working.
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Omnex OS is an AI Operating System designed to unify scattered
                data, workflows, and institutional knowledge into a connected
                intelligence layer. It brings together two complementary
                environments:
              </p>
            </div>

            {/* Personal Brain vs Company Brain */}
            <div className="grid grid-cols-1 border-t border-l border-border md:grid-cols-2">
              {PRODUCT_ENVIRONMENTS.map((env) => (
                <div
                  key={env.title}
                  className="flex flex-col gap-4 border-r border-b border-border bg-card/30 p-7"
                >
                  <div className="flex flex-col gap-1.5">
                    <h3 className="text-base font-medium text-foreground">
                      {env.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {env.summary}
                    </p>
                  </div>
                  <ul className="flex flex-col gap-2 border-t border-border pt-4 text-sm text-foreground/85">
                    {env.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2.5">
                        <span className="mt-2 size-1 shrink-0 rounded-full bg-primary" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* The Omnex Architecture (4 modules) */}
            <div className="flex flex-col gap-5">
              <h3 className="text-base font-medium text-foreground">
                The Omnex Architecture
              </h3>
              <div className="grid grid-cols-1 border-t border-l border-border sm:grid-cols-2 lg:grid-cols-4">
                {ARCHITECTURE_MODULES.map((mod) => (
                  <div
                    key={mod.name}
                    className="flex flex-col gap-2 border-r border-b border-border bg-card/30 p-6 transition-colors duration-150 hover:bg-card/60"
                  >
                    <span className="font-mono text-[11px] text-primary">
                      {mod.subtitle}
                    </span>
                    <h4 className="text-sm font-medium text-foreground">
                      {mod.name}
                    </h4>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {mod.detail}
                    </p>
                  </div>
                ))}
              </div>
              <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
                Together, these capabilities form the foundation of an operating
                system that connects knowledge, intelligence, automation, and
                business operations.
              </p>
            </div>
          </div>
        </section>

        {/* 04. HOW OMNEX WORKS */}
        <section className="border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 py-24">
            <div className="flex max-w-2xl flex-col gap-3">
              <span className="font-mono text-xs text-primary">
                04 · How Omnex Works
              </span>
              <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
                From scattered context to coordinated action.
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Omnex is designed around four connected capabilities.
              </p>
            </div>

            <div className="grid grid-cols-1 border-t border-l border-border sm:grid-cols-2 lg:grid-cols-4">
              {WORKFLOW_CAPABILITIES.map((step) => (
                <div
                  key={step.number}
                  className="flex flex-col gap-2.5 border-r border-b border-border bg-card/30 p-6 transition-colors duration-150 hover:bg-card/60"
                >
                  <span className="font-mono text-xs text-primary">
                    {step.number}
                  </span>
                  <h3 className="text-base font-medium text-foreground">
                    {step.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {step.detail}
                  </p>
                </div>
              ))}
            </div>

            {/* Moving Beyond Reactive AI */}
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-1">
                <h3 className="text-base font-medium text-foreground">
                  Moving Beyond Reactive AI
                </h3>
                <p className="text-sm text-muted-foreground">
                  Two capabilities represent the proactive direction of Omnex:
                </p>
              </div>
              <div className="grid grid-cols-1 border-t border-l border-border md:grid-cols-2">
                {PROACTIVE_PILLARS.map((item) => (
                  <div
                    key={item.title}
                    className="flex flex-col gap-2 border-r border-b border-border bg-card/30 p-7"
                  >
                    <h4 className="text-sm font-medium text-foreground">
                      {item.title}
                    </h4>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
              <p className="max-w-2xl text-sm leading-relaxed text-foreground/85">
                The objective is not simply to help people find information. It
                is to help them recognize what matters and move work forward.
              </p>
            </div>
          </div>
        </section>

        {/* 05. WHY OMNEX — OUR DIFFERENTIATION */}
        <section className="border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 py-24">
            <div className="flex max-w-2xl flex-col gap-3">
              <span className="font-mono text-xs text-primary">
                05 · Why Omnex — Our Differentiation
              </span>
              <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
                Intelligence should understand the workspace, not just the
                prompt.
              </h2>
            </div>

            <div className="grid grid-cols-1 border-t border-l border-border md:grid-cols-2">
              {DIFFERENTIATORS.map((diff) => (
                <div
                  key={diff.number}
                  className="flex flex-col gap-2.5 border-r border-b border-border bg-card/30 p-7 transition-colors duration-150 hover:bg-card/60"
                >
                  <span className="font-mono text-xs text-primary">
                    {diff.number}
                  </span>
                  <h3 className="text-base font-medium text-foreground">
                    {diff.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {diff.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 06. MARKET OPPORTUNITY & GO-TO-MARKET */}
        <section className="border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 py-24">
            <div className="flex max-w-2xl flex-col gap-3">
              <span className="font-mono text-xs text-primary">
                06 · Market Opportunity &amp; Go-To-Market
              </span>
              <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
                Start with the individual. Expand into the organization.
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Omnex targets a broad and growing spectrum of modern work — from
                independent professionals managing multiple clients to
                organizations coordinating complex operations.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Left: Initial Market Segments */}
              <div className="flex flex-col gap-4 lg:col-span-6">
                <h3 className="text-base font-medium text-foreground">
                  Initial Market Segments
                </h3>
                <div className="flex flex-col divide-y divide-border border border-border bg-card/30">
                  {MARKET_SEGMENTS.map((seg) => (
                    <div key={seg.title} className="flex flex-col gap-1 p-5">
                      <h4 className="text-sm font-medium text-foreground">
                        {seg.title}
                      </h4>
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        {seg.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Go-To-Market Strategy */}
              <div className="flex flex-col gap-4 lg:col-span-6">
                <h3 className="text-base font-medium text-foreground">
                  Go-To-Market Strategy
                </h3>
                <div className="flex flex-col divide-y divide-border border border-border bg-card/30">
                  {GTM_PHASES.map((phase) => (
                    <div key={phase.phase} className="flex flex-col gap-1.5 p-6">
                      <span className="font-mono text-[11px] text-primary">
                        {phase.phase}
                      </span>
                      <h4 className="text-sm font-medium text-foreground">
                        {phase.title}
                      </h4>
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        {phase.detail}
                      </p>
                    </div>
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Our long-term strategy is to establish Omnex as a platform
                  that can grow with users — from individual workspaces to
                  complex organizational environments.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 07. BUSINESS MODEL */}
        <section className="border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 py-24">
            <div className="flex max-w-2xl flex-col gap-3">
              <span className="font-mono text-xs text-primary">
                07 · Business Model
              </span>
              <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
                A scalable model built around how people work.
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Omnex is designed around a flexible SaaS model serving
                individuals, growing teams, and enterprise organizations.
              </p>
            </div>

            <div className="grid grid-cols-1 border-t border-l border-border sm:grid-cols-2 lg:grid-cols-4">
              {SAAS_TIERS.map((tier) => (
                <div
                  key={tier.name}
                  className="flex flex-col gap-2 border-r border-b border-border bg-card/30 p-6 transition-colors duration-150 hover:bg-card/60"
                >
                  <span className="font-mono text-[11px] text-primary">
                    {tier.role}
                  </span>
                  <h3 className="text-base font-medium text-foreground">
                    {tier.name}
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {tier.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-5">
              <h3 className="text-base font-medium text-foreground">
                Additional Revenue Opportunities
              </h3>
              <div className="grid grid-cols-1 border-t border-l border-border md:grid-cols-2">
                {ADDITIONAL_REVENUE.map((rev) => (
                  <div
                    key={rev.title}
                    className="flex flex-col gap-2 border-r border-b border-border bg-card/30 p-6"
                  >
                    <h4 className="text-sm font-medium text-foreground">
                      {rev.title}
                    </h4>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {rev.detail}
                    </p>
                  </div>
                ))}
              </div>
              <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
                The business model is designed to combine recurring SaaS revenue
                with expansion opportunities as customers increase their usage
                and operational complexity.
              </p>
            </div>
          </div>
        </section>

        {/* 08. PRODUCT PROGRESS & ROADMAP */}
        <section className="border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 py-24">
            <div className="flex max-w-2xl flex-col gap-3">
              <span className="font-mono text-xs text-primary">
                08 · Product Progress &amp; Roadmap
              </span>
              <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
                Building toward a new operating layer for work.
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Our development strategy focuses on establishing the core
                intelligence architecture first, then expanding into proactive
                capabilities, workflow automation, and a broader ecosystem.
              </p>
            </div>

            <div className="grid grid-cols-1 border-t border-l border-border md:grid-cols-3">
              {ROADMAP_STAGES.map((stage) => (
                <div
                  key={stage.stage}
                  className="flex flex-col gap-4 border-r border-b border-border bg-card/30 p-7"
                >
                  <div className="flex flex-col gap-1">
                    <span className="inline-flex items-center gap-2 font-mono text-xs text-foreground">
                      <span
                        className={cn("size-2 rounded-full", stage.dotClass)}
                      />
                      {stage.stage}
                    </span>
                    <h3 className="text-sm font-medium text-muted-foreground">
                      {stage.subtitle}
                    </h3>
                  </div>

                  <ul className="flex flex-col gap-2 border-t border-border pt-4 text-xs leading-relaxed text-foreground/85">
                    {stage.items.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="mt-1.5 size-1 shrink-0 rounded-full bg-muted-foreground/60" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="rounded-lg border border-border bg-card/20 px-5 py-3.5 text-xs text-muted-foreground">
              <span className="font-medium text-foreground">
                Development status and milestone dates:
              </span>{" "}
              [Insert verified shipped capabilities, current development
              priorities, and target dates.]
            </div>
          </div>
        </section>

        {/* 09. THE FOUNDING TEAM */}
        <section className="border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 py-24">
            <div className="flex max-w-2xl flex-col gap-3">
              <span className="font-mono text-xs text-primary">
                09 · The Founding Team
              </span>
              <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
                Built by hands-on builders.
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                The Omnex is being built around a belief that the future of
                software will be defined by systems that understand context,
                reduce operational complexity, and help people execute work more
                effectively.
              </p>
            </div>

            <div className="flex flex-col">
              <div className="grid grid-cols-1 border-t border-l border-border md:grid-cols-2">
                {FOUNDERS.map((founder) => (
                  <div
                    key={founder.role}
                    className="flex flex-col gap-3 border-r border-b border-border bg-card/30 p-7"
                  >
                    <div className="flex flex-col gap-0.5">
                      <h3 className="text-base font-medium text-foreground">
                        {founder.name}
                      </h3>
                      <span className="font-mono text-xs text-primary">
                        {founder.role}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {founder.bio}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 border-l border-border sm:grid-cols-2 lg:grid-cols-4">
                {APPROACH_ITEMS.map((item) => (
                  <div
                    key={item}
                    className="border-r border-b border-border bg-background px-5 py-4 text-xs text-muted-foreground"
                  >
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 10. INVESTOR ACCESS */}
        <section id="investor-access" className="scroll-mt-20">
          <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 px-6 py-24 lg:grid-cols-12">
            <div className="flex flex-col justify-between gap-8 lg:col-span-5">
              <div className="flex flex-col gap-4">
                <span className="font-mono text-xs text-primary">
                  10 · Investor Access
                </span>
                <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
                  Backing the next evolution of work.
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  We are building The Omnex around a long-term vision: an
                  intelligent operating layer that connects knowledge,
                  understands context, and helps individuals and organizations
                  move work forward.
                </p>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  We welcome conversations with early-stage investors, angel
                  investors, and strategic partners who share our conviction
                  about the future of AI and modern work. Whether you are
                  interested in the product, the market opportunity, or the
                  broader vision, we would be glad to share more.
                </p>
              </div>

              <div className="flex flex-col gap-2 border-t border-border pt-5 text-xs">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-muted-foreground">
                    Investor Contact
                  </span>
                  <span className="text-foreground">
                    [Insert official investor email]
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-muted-foreground">
                    Pitch Deck
                  </span>
                  <span className="text-foreground">
                    Available upon request
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 pt-2">
                  <span className="font-mono text-muted-foreground">
                    Product Preview
                  </span>
                  <Link
                    href="/workspace"
                    className="font-medium text-primary transition-opacity hover:opacity-80"
                  >
                    Open live workspace
                  </Link>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <InvestorInquiryForm />
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
