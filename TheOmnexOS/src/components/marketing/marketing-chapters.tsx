"use client";

import { useState } from "react";
import {
  BookOpen,
  Briefcase,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  FileText,
  Layers,
  Lock,
  Minus,
  Plus,
  ScanText,
  Send,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { Kbd } from "@/components/ui/kbd";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/* 1. Before vs. After — Stop re-explaining your work to AI                   */
/* -------------------------------------------------------------------------- */

const BEFORE_ITEMS = [
  {
    title: "Re-pasting client context every morning",
    detail:
      "Copy-pasting briefs, tone guidelines, and past threads into generic chats before asking a single question.",
  },
  {
    title: "Promises buried in long email threads",
    detail:
      "“I'll send the revised quote tomorrow” slips through the cracks when 40 messages arrive before noon.",
  },
  {
    title: "Risk of mixing Client A into Client B",
    detail:
      "One shared AI chat history makes it easy for the wrong pricing, logo version, or tone to leak across projects.",
  },
  {
    title: "Robotic replies that don't sound like you",
    detail:
      "Spending just as long rewriting stiff AI drafts as writing the email yourself from scratch.",
  },
] as const;

const AFTER_ITEMS = [
  {
    title: "One click switches the entire brain",
    detail:
      "Every client or team lives in a dedicated workspace with its own docs, history, and voice already loaded.",
  },
  {
    title: "Ghost Tasks surface automatically",
    detail:
      "Drop in an email or meeting note and watch hidden commitments turn into tasks with due dates and quotes.",
  },
  {
    title: "Strict separation between workspaces",
    detail:
      "Docs, tasks, and drafts stay locked inside their workspace—impossible to cross-contaminate across clients.",
  },
  {
    title: "Replies written in your exact voice",
    detail:
      "Draft grounded updates in seconds using that workspace's briefs, pricing, and preferred communication style.",
  },
] as const;

const VALUE_PILLS = [
  {
    id: "zero-mix",
    label: "Zero context mixing",
    detail:
      "Each workspace has its own isolated Brain Vault and task list, so switching clients never blends context.",
  },
  {
    id: "setup",
    label: "60-second setup",
    detail:
      "Pick a starter template, name your first workspace, paste one note, and start working immediately.",
  },
  {
    id: "human",
    label: "Human-in-the-loop",
    detail:
      "TheOmnexOS surfaces tasks and drafts replies for you—nothing is sent or committed without your approval.",
  },
  {
    id: "voice",
    label: "Sounds like you",
    detail:
      "Set a distinct tone of voice per workspace so every draft matches how you actually talk to that client or team.",
  },
] as const;

export function BeforeAfterChapter() {
  const [expandedPill, setExpandedPill] = useState<string | null>("zero-mix");

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Before: Scattered Workflow */}
        <div className="flex flex-col gap-5 rounded-xl border border-border bg-[#0d0e11] p-6">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <span className="text-sm font-medium text-muted-foreground">
              Without TheOmnexOS
            </span>
            <span className="font-mono text-[11px] text-muted-foreground">
              Scattered tools
            </span>
          </div>

          <div className="flex flex-col gap-4">
            {BEFORE_ITEMS.map((item) => (
              <div key={item.title} className="flex items-start gap-3">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-border bg-secondary/60 text-muted-foreground">
                  <X className="size-3" strokeWidth={1.75} />
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium text-muted-foreground">
                    {item.title}
                  </span>
                  <p className="text-xs leading-relaxed text-muted-foreground/80">
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* After: Calm Proactive Workspace */}
        <div className="surface-rim flex flex-col gap-5 rounded-xl border border-primary/30 bg-card p-6">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <span className="text-sm font-medium text-foreground">
              With TheOmnexOS
            </span>
            <span className="font-mono text-[11px] text-[#4cc38a]">
              Calm &amp; proactive
            </span>
          </div>

          <div className="flex flex-col gap-4">
            {AFTER_ITEMS.map((item) => (
              <div key={item.title} className="flex items-start gap-3">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-primary/40 bg-primary/15 text-primary">
                  <Check className="size-3" strokeWidth={2} />
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium text-foreground">
                    {item.title}
                  </span>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Expandable + Value Index */}
      <div className="flex flex-col gap-3">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {VALUE_PILLS.map((pill) => {
            const isOpen = expandedPill === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setExpandedPill(isOpen ? null : pill.id)}
                className={cn(
                  "flex items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-left text-xs font-medium transition-colors duration-150",
                  isOpen
                    ? "border-white/20 bg-secondary text-foreground"
                    : "border-border bg-card/50 text-muted-foreground hover:border-white/15 hover:text-foreground"
                )}
              >
                <span>{pill.label}</span>
                {isOpen ? (
                  <Minus className="size-3.5 shrink-0" strokeWidth={1.5} />
                ) : (
                  <Plus className="size-3.5 shrink-0" strokeWidth={1.5} />
                )}
              </button>
            );
          })}
        </div>

        {expandedPill ? (
          <div className="rounded-lg border border-border bg-card/60 px-4 py-3 text-sm leading-relaxed text-muted-foreground">
            {VALUE_PILLS.find((p) => p.id === expandedPill)?.detail}
          </div>
        ) : null}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Daily Workflows — 1-over-2 Bento Grid (Human Buyer Language)            */
/* -------------------------------------------------------------------------- */

const SCAN_SAMPLES = [
  {
    id: "email",
    label: "Client email",
    source: "Marcus · Nova Retail",
    rawBefore: "October remarketing CPA jumped 18%. Please ",
    highlight: "send a budget reallocation plan by Thursday 3 PM",
    rawAfter: " and confirm logo v2.4 is on the landing page banners.",
    tasks: [
      { title: "Send remarketing CPA plan", due: "Thu 15:00", priority: "High" },
      { title: "Verify logo v2.4 on banners", due: "Next week", priority: "Medium" },
    ],
  },
  {
    id: "call",
    label: "Sales call",
    source: "Clara · Acme Corp",
    rawBefore: "Ops team loved the isolation demo. ",
    highlight: "Send the 25-seat quote with security terms tomorrow PM",
    rawAfter: " and share the privacy overview with David before Monday.",
    tasks: [
      { title: "Send 25-seat Team quote", due: "Tomorrow PM", priority: "High" },
      { title: "Share privacy overview with CTO", due: "Before Mon", priority: "High" },
    ],
  },
] as const;

const TONE_DEMOS = [
  {
    id: "direct",
    label: "Direct",
    output:
      "Confirmed. You'll have the remarketing CPA plan by Thursday 3 PM, and we're verifying logo v2.4 on all banners today.",
  },
  {
    id: "structured",
    label: "Structured",
    output:
      "Two items locked in for Nova Q4:\n• CPA reallocation plan — delivered Thu 15:00 (target < $4)\n• Banner logo v2.4 audit — verified before Monday launch",
  },
  {
    id: "sales",
    label: "B2B Sales",
    output:
      "Attaching the 25-seat proposal with our zero-training privacy addendum. Happy to walk David through security details on Monday.",
  },
] as const;

export function AiCommandBento() {
  const [scanId, setScanId] = useState<string>(SCAN_SAMPLES[0].id);
  const [toneId, setToneId] = useState<string>(TONE_DEMOS[0].id);

  const sample =
    SCAN_SAMPLES.find((s) => s.id === scanId) ?? SCAN_SAMPLES[0];
  const tone = TONE_DEMOS.find((t) => t.id === toneId) ?? TONE_DEMOS[0];

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* TOP FULL-WIDTH BENTO CARD: Ghost Task Detector */}
      <div className="surface-rim flex flex-col gap-6 rounded-xl border border-border bg-card p-6 lg:col-span-12 lg:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex max-w-lg flex-col gap-1.5">
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
              <ScanText className="size-4 text-primary" strokeWidth={1.5} />
              <span>Catch promises before they slip</span>
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Paste raw emails or meeting notes to pull out every commitment,
              deadline, and exact source quote automatically.
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-border bg-background p-1">
            {SCAN_SAMPLES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setScanId(item.id)}
                className={cn(
                  "rounded-md px-3 py-1 text-xs transition-colors duration-150",
                  scanId === item.id
                    ? "bg-secondary font-medium text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Raw input snippet */}
          <div className="flex flex-col gap-2 rounded-lg border border-border bg-background p-4 lg:col-span-6">
            <div className="flex items-center justify-between font-mono text-[11px] text-muted-foreground">
              <span>{sample.source}</span>
              <span>Incoming message</span>
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">
              &ldquo;{sample.rawBefore}
              <span className="rounded bg-primary/20 px-1 py-0.5 text-foreground">
                {sample.highlight}
              </span>
              {sample.rawAfter}&rdquo;
            </p>
          </div>

          {/* Extracted structured tasks */}
          <div className="flex flex-col gap-2 rounded-lg border border-border bg-background p-4 lg:col-span-6">
            <div className="flex items-center justify-between font-mono text-[11px] text-muted-foreground">
              <span>Next steps ready to save</span>
              <span className="tabular-nums text-primary">
                {sample.tasks.length} tasks found
              </span>
            </div>
            <div className="flex flex-col gap-2">
              {sample.tasks.map((task) => (
                <div
                  key={task.title}
                  className="flex items-center justify-between gap-3 rounded-md border border-border bg-secondary/60 px-3 py-2 text-xs"
                >
                  <span className="flex min-w-0 items-center gap-2 font-medium text-foreground">
                    <Check
                      className="size-3.5 shrink-0 text-primary"
                      strokeWidth={1.75}
                    />
                    <span className="truncate">{task.title}</span>
                  </span>
                  <span className="shrink-0 whitespace-nowrap font-mono text-[11px] tabular-nums text-muted-foreground">
                    {task.due} · {task.priority}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM-LEFT BENTO CARD: Scoped Brain Vault */}
      <div className="surface-rim flex flex-col justify-between gap-6 rounded-xl border border-border bg-card p-6 lg:col-span-6">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <BookOpen className="size-4 text-muted-foreground" strokeWidth={1.5} />
            <span>One Brain Vault per client or team</span>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Keep briefs, pricing sheets, and working rules organized inside each
            workspace—so answers are always accurate.
          </p>
        </div>

        <div className="flex flex-col gap-2 rounded-lg border border-border bg-background p-3.5">
          {[
            { name: "Q4 Campaign Brief", ws: "Nova Retail", meta: "CPA < $4" },
            { name: "Team Pricing 2026", ws: "Acme Corp", meta: "25+ seats" },
            { name: "Client Guidelines", ws: "Consulting", meta: "4h reply SLA" },
          ].map((doc, idx) => (
            <div
              key={doc.name}
              className={cn(
                "flex items-center justify-between gap-3 rounded-md border px-3 py-2 text-xs",
                idx === 0
                  ? "border-primary/35 bg-secondary text-foreground"
                  : "border-border bg-card/50 text-muted-foreground"
              )}
            >
              <span className="flex min-w-0 items-center gap-2 font-medium">
                <FileText className="size-3.5 shrink-0" strokeWidth={1.5} />
                <span className="truncate">{doc.name}</span>
              </span>
              <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                {doc.ws} · {doc.meta}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* BOTTOM-RIGHT BENTO CARD: Voice-Matched AI Draft */}
      <div className="surface-rim flex flex-col justify-between gap-6 rounded-xl border border-border bg-card p-6 lg:col-span-6">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <Send className="size-4 text-muted-foreground" strokeWidth={1.5} />
            <span>Drafts that sound like you</span>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Generate email replies and weekly updates grounded in workspace docs
            and tailored to each relationship&apos;s tone.
          </p>
        </div>

        <div className="flex flex-col gap-3 rounded-lg border border-border bg-background p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              {TONE_DEMOS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setToneId(item.id)}
                  className={cn(
                    "rounded-md px-2.5 py-1 text-xs transition-colors duration-150",
                    toneId === item.id
                      ? "bg-secondary font-medium text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <span className="font-mono text-[11px] text-muted-foreground">
              Workspace voice
            </span>
          </div>

          <p className="min-h-[60px] whitespace-pre-line text-xs leading-relaxed text-foreground">
            {tone.output}
          </p>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Role-Based Use Cases Explorer (4 Business Buyer Personas)               */
/* -------------------------------------------------------------------------- */

const BUYER_ROLES = [
  {
    id: "freelancers",
    role: "Freelancers & Solopreneurs",
    icon: Briefcase,
    sentence: "Run five clients from one desk.",
    headline: "Switch clients in one click without losing context",
    detail:
      "Keep every client's brief, rate card, and voice profile separate. Stop repeating background info or worrying about sending the wrong draft.",
    workspaceLabel: "Solo — Consulting",
    shortcut: ["⌘", "K"],
    highlights: [
      { label: "Active workspaces", value: "5 isolated clients" },
      { label: "Out-of-scope catch", value: "Flagged before work starts" },
      { label: "Reply drafting", value: "Matches your exact writing style" },
    ],
  },
  {
    id: "agencies",
    role: "Agencies",
    icon: Layers,
    sentence: "Catch every scope change hidden in email.",
    headline: "Turn messy client feedback into tracked deliverables",
    detail:
      "Store campaign briefs and brand assets in Brain Vault, pull out every deadline from client threads, and draft Thursday recaps in seconds.",
    workspaceLabel: "Agency — Nova Retail",
    shortcut: ["↵"],
    highlights: [
      { label: "Ghost Task scan", value: "2 urgent deliverables extracted" },
      { label: "Brief grounding", value: "Target CPA < $4 · Logo v2.4" },
      { label: "Weekly reporting", value: "Bullet-first draft ready to send" },
    ],
  },
  {
    id: "sales",
    role: "B2B Sales",
    icon: Users,
    sentence: "Never drop a quote or follow-up.",
    headline: "Turn discovery notes into grounded proposals",
    detail:
      "Capture next steps from every demo call and send accurate pricing and security replies backed by your latest sales docs.",
    workspaceLabel: "Sales — Acme Corp",
    shortcut: ["⌘", "↵"],
    highlights: [
      { label: "Call follow-ups", value: "25-seat quote due tomorrow PM" },
      { label: "Pricing accuracy", value: "Pulled from Team Pricing 2026" },
      { label: "Deal momentum", value: "Zero forgotten buyer requests" },
    ],
  },
  {
    id: "founders",
    role: "Founders & Ops",
    icon: Building2,
    sentence: "Turn scattered SOPs into an instant team brain.",
    headline: "One source of truth without rigid templates",
    detail:
      "Connect operational manuals, meeting decisions, and key policies into private department workspaces so nobody repeats past mistakes.",
    workspaceLabel: "Ops — Leadership",
    shortcut: ["⌘", "K"],
    highlights: [
      { label: "Knowledge access", value: "Instant answers from team SOPs" },
      { label: "Accountability", value: "Every decision tracked to done" },
      { label: "Team scaling", value: "Add workspaces as departments grow" },
    ],
  },
] as const;

export function RoleUseCasesExplorer() {
  const [selectedId, setSelectedId] = useState<string>(BUYER_ROLES[0].id);
  const active =
    BUYER_ROLES.find((r) => r.id === selectedId) ?? BUYER_ROLES[0];
  const ActiveIcon = active.icon;

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
      {/* Left: Clickable role sentences */}
      <div className="flex flex-col gap-3 lg:col-span-6">
        {BUYER_ROLES.map((item) => {
          const isSelected = item.id === active.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={cn(
                "flex flex-col gap-1 rounded-xl border px-4 py-3.5 text-left transition-colors duration-150",
                isSelected
                  ? "border-white/15 bg-card text-foreground"
                  : "border-transparent text-muted-foreground hover:bg-card/50 hover:text-foreground"
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-base font-medium tracking-[-0.01em]">
                  {item.sentence}
                </span>
                <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                  {item.role}
                </span>
              </div>
              {isSelected ? (
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {item.detail}
                </p>
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Right: Clean Day-in-the-Life Workspace Preview Card */}
      <div className="surface-float flex flex-col gap-5 rounded-xl border border-white/[0.08] bg-[#0e0f12] p-6 lg:col-span-6">
        <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
          <span className="inline-flex items-center gap-2 text-xs font-medium text-foreground">
            <ActiveIcon className="size-4 text-primary" strokeWidth={1.5} />
            {active.workspaceLabel}
          </span>
          <span className="flex items-center gap-1">
            {active.shortcut.map((key) => (
              <Kbd key={key}>{key}</Kbd>
            ))}
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          <h3 className="text-base font-medium text-foreground">
            {active.headline}
          </h3>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {active.detail}
          </p>
        </div>

        <div className="flex flex-col divide-y divide-border rounded-lg border border-border bg-[#0a0b0d]">
          {active.highlights.map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between gap-4 px-4 py-3 text-xs"
            >
              <span className="text-muted-foreground">{row.label}</span>
              <span className="font-medium text-foreground">{row.value}</span>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between pt-1 font-mono text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="size-3.5 text-[#4cc38a]" strokeWidth={1.5} />
            Private to this workspace
          </span>
          <span>Press ⌘K anywhere</span>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Plain-English Privacy & Trust + Collapsible IT & Security Spec Drawer   */
/* -------------------------------------------------------------------------- */

const TRUST_GUARANTEES = [
  {
    icon: Lock,
    title: "Strict workspace separation",
    detail:
      "Docs, tasks, and drafts in one workspace are completely invisible to every other workspace.",
  },
  {
    icon: ShieldCheck,
    title: "Never trained on your data",
    detail:
      "Your client briefs, pricing sheets, and private notes remain yours and never train public AI models.",
  },
  {
    icon: UserCheck,
    title: "You always stay in control",
    detail:
      "AI extracts tasks and drafts replies for review—nothing is ever sent or changed without your click.",
  },
] as const;

const IT_SPECS = [
  {
    label: "Database isolation",
    value: "PostgreSQL Row Level Security (auth.uid()) on every table",
  },
  {
    label: "Authentication",
    value: "Server-verified JWT sessions — no service_role bypass on user routes",
  },
  {
    label: "Deployment freedom",
    value: "Standalone Docker build ready for VPS, private Cloud VPC, or On-Premise",
  },
] as const;

export function PrivacyTrustSection() {
  const [showItSpecs, setShowItSpecs] = useState(false);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 border-t border-l border-border md:grid-cols-3">
        {TRUST_GUARANTEES.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="flex flex-col gap-3 border-r border-b border-border bg-card/30 p-7"
            >
              <Icon
                className="size-4 text-muted-foreground"
                strokeWidth={1.5}
              />
              <h3 className="text-base font-medium text-foreground">
                {item.title}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {item.detail}
              </p>
            </div>
          );
        })}
      </div>

      {/* Progressive disclosure for CTOs / IT evaluators (collapsed by default) */}
      <div className="rounded-xl border border-border bg-card/40">
        <button
          type="button"
          onClick={() => setShowItSpecs((prev) => !prev)}
          className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left text-xs font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
          aria-expanded={showItSpecs}
        >
          <span className="inline-flex items-center gap-2">
            {showItSpecs ? (
              <ChevronDown className="size-3.5" strokeWidth={1.5} />
            ) : (
              <ChevronRight className="size-3.5" strokeWidth={1.5} />
            )}
            <span>For IT &amp; Security teams</span>
          </span>
          <span className="font-mono text-[11px] text-muted-foreground">
            PostgreSQL RLS · JWT · Self-host Docker
          </span>
        </button>

        {showItSpecs ? (
          <div className="grid grid-cols-1 gap-4 border-t border-border p-5 md:grid-cols-3">
            {IT_SPECS.map((spec) => (
              <div key={spec.label} className="flex flex-col gap-1">
                <span className="font-mono text-[11px] text-foreground">
                  {spec.label}
                </span>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {spec.value}
                </p>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
