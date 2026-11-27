import Image from "next/image";
import {
  Calendar,
  Database,
  FileText,
  Layers,
  Lock,
  Mail,
  MessageSquare,
  ScanText,
  Shield,
  Users,
  Workflow,
} from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * SECTION 2 VISUAL: Fragmented Tools -> Omnex Intelligence Layer Convergence Diagram
 */
export function FragmentationDiagram() {
  const disconnectedTools = [
    { icon: Mail, label: "Email", meta: "Threads" },
    { icon: MessageSquare, label: "Messaging", meta: "Channels" },
    { icon: Calendar, label: "Calendars", meta: "Meetings" },
    { icon: FileText, label: "Documents", meta: "Briefs & SOPs" },
    { icon: Users, label: "CRMs", meta: "Deal notes" },
    { icon: Layers, label: "Task boards", meta: "Tickets" },
  ] as const;

  const outcomes = [
    { label: "Unified Context", detail: "Isolated per client or team" },
    { label: "Detected Commitments", detail: "Promises & deadlines surfaced" },
    { label: "Coordinated Action", detail: "Grounded drafts & workflows" },
  ] as const;

  return (
    <div className="grid grid-cols-1 items-center gap-5 border border-border bg-card/30 p-4 sm:gap-6 sm:p-6 lg:grid-cols-12 lg:p-8">
      <div className="flex flex-col gap-3 lg:col-span-5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-muted-foreground">
            Fragmented tool sprawl
          </span>
          <span className="font-mono text-[10px] text-muted-foreground">
            Disconnected context
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
          {disconnectedTools.map((tool) => {
            const Icon = tool.icon;
            return (
              <div
                key={tool.label}
                className="flex min-w-0 items-center gap-2 rounded-lg border border-dashed border-white/[0.1] bg-[#0b0c0f] px-2.5 py-2 sm:gap-2.5 sm:px-3 sm:py-2.5"
              >
                <Icon
                  className="size-3.5 shrink-0 text-muted-foreground"
                  strokeWidth={1.6}
                />
                <div className="flex min-w-0 flex-col">
                  <span className="truncate text-xs font-medium text-foreground/85">
                    {tool.label}
                  </span>
                  <span className="truncate font-mono text-[10px] text-muted-foreground">
                    {tool.meta}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col items-center justify-center gap-2 lg:col-span-2">
        <div className="h-4 w-px bg-gradient-to-b from-white/15 to-primary/70 lg:hidden" />
        <div className="hidden h-px w-full bg-gradient-to-r from-white/10 via-primary/70 to-primary lg:block" />
        <div className="flex items-center gap-2 rounded-lg border border-primary/45 bg-[#161522] px-3.5 py-2 shadow-[0_0_24px_rgba(124,107,240,0.16)]">
          <Image
            src="/brand/theomnex-mark.png"
            alt="Omnex OS"
            width={16}
            height={16}
            className="size-4 shrink-0 object-contain"
          />
          <span className="whitespace-nowrap font-mono text-xs font-medium text-foreground">
            Omnex OS
          </span>
        </div>
        <span className="whitespace-nowrap font-mono text-[10px] text-primary">
          Intelligence layer
        </span>
        <div className="h-4 w-px bg-gradient-to-b from-primary/70 to-white/15 lg:hidden" />
      </div>

      <div className="flex flex-col gap-3 lg:col-span-5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-foreground">
            Coordinated operating layer
          </span>
          <span className="font-mono text-[10px] text-[#4cc38a]">
            Persistent context
          </span>
        </div>
        <div className="flex flex-col gap-2">
          {outcomes.map((item, idx) => (
            <div
              key={item.label}
              className="flex flex-col gap-0.5 rounded-lg border border-white/[0.09] bg-[#121318] px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:py-3"
            >
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-[10px] text-primary">
                  0{idx + 1}
                </span>
                <span className="text-xs font-medium text-foreground">
                  {item.label}
                </span>
              </div>
              <span className="pl-6 font-mono text-[10px] text-muted-foreground sm:pl-0">
                {item.detail}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * SECTION 3 VISUAL: Clear 3-Tier Omnex Architecture
 * Tier 1: Omnex OS — Unified Intelligence Layer
 * Tier 2: Personal Brain (Individual context) | Company Brain (Organizational context)
 * Tier 3: Enterprise capability layer (Nexus Enterprise, OmniFlow Suite, Core Shield, Data Horizon)
 */
export function OmnexArchitectureDiagram() {
  const enterpriseCapabilities = [
    {
      name: "Nexus Enterprise",
      role: "Business Command Center",
      detail: "Org health, business goals, and team performance visibility.",
      icon: Layers,
    },
    {
      name: "OmniFlow Suite",
      role: "Workflow Automation",
      detail: "Context-aware processes adapted to how teams actually work.",
      icon: Workflow,
    },
    {
      name: "Core Shield",
      role: "Security Infrastructure",
      detail: "Data protection, RBAC, and enterprise compliance direction.",
      icon: Shield,
    },
    {
      name: "Data Horizon",
      role: "Business Intelligence",
      detail: "Revenue funnels, campaign ROI, and operational trends.",
      icon: Database,
    },
  ] as const;

  return (
    <div
      className="relative flex flex-col gap-5 overflow-hidden border border-border bg-[#0a0b0e] p-4 sm:gap-6 sm:p-6 lg:p-10"
      style={{
        backgroundImage:
          "radial-gradient(rgba(242,242,245,0.09) 1px, transparent 1px)",
        backgroundSize: "20px 20px",
      }}
    >
      {/* Tier 1: Omnex OS Unified Intelligence Layer */}
      <div className="flex flex-col items-center gap-2">
        <div className="flex w-full max-w-xl items-center justify-between gap-3 rounded-xl border border-primary/55 bg-[#161522] px-4 py-3.5 shadow-[0_0_36px_rgba(124,107,240,0.16)] sm:px-5 sm:py-4">
          <div className="flex items-center gap-3">
            <Image
              src="/brand/theomnex-mark.png"
              alt="Omnex OS"
              width={20}
              height={20}
              className="size-5 shrink-0 object-contain"
            />
            <div className="flex flex-col">
              <span className="text-sm font-medium text-foreground">
                Omnex OS
              </span>
              <span className="font-mono text-[11px] text-primary">
                Unified Intelligence Layer
              </span>
            </div>
          </div>
          <span className="hidden rounded border border-border bg-background/60 px-2 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline-block">
            Product architecture
          </span>
        </div>
        <div
          aria-hidden="true"
          className="h-4 w-px bg-gradient-to-b from-primary/70 to-white/15 sm:h-5"
        />
      </div>

      {/* Tier 2: Two Operating Contexts (Personal Brain & Company Brain) */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
        <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-white/[0.1] bg-[#111218]/95 p-3.5 sm:gap-2.5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <h3 className="text-sm font-medium text-foreground sm:text-base">
              Personal Brain
            </h3>
            <span className="rounded border border-border bg-white/[0.03] px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground sm:px-2 sm:text-[10px]">
              Individual
            </span>
          </div>
          <p className="text-[11px] leading-relaxed text-muted-foreground sm:text-xs">
            Isolated client workspaces, personal knowledge, and individual
            writing voice for freelancers, creators, and independent builders.
          </p>
        </div>

        <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-white/[0.1] bg-[#111218]/95 p-3.5 sm:gap-2.5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <h3 className="text-sm font-medium text-foreground sm:text-base">
              Company Brain
            </h3>
            <span className="rounded border border-border bg-white/[0.03] px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground sm:px-2 sm:text-[10px]">
              Organization
            </span>
          </div>
          <p className="text-[11px] leading-relaxed text-muted-foreground sm:text-xs">
            Shared internal knowledge, team coordination, adaptive workflows,
            and operational visibility across departments.
          </p>
        </div>
      </div>

      {/* Connector to Enterprise Capability Layer */}
      <div className="flex flex-col items-center gap-2 pt-0.5">
        <div
          aria-hidden="true"
          className="h-4 w-px bg-gradient-to-b from-white/15 to-primary/50 sm:h-5"
        />
        <span className="rounded border border-border bg-[#111217] px-3 py-1 font-mono text-[10px] text-muted-foreground">
          Enterprise capability layer
        </span>
      </div>

      {/* Tier 3: 4 Enterprise Capability Modules (2x2 mobile, 4-col desktop) */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
        {enterpriseCapabilities.map((cap) => {
          const Icon = cap.icon;
          return (
            <div
              key={cap.name}
              className="flex min-w-0 flex-col gap-2 rounded-lg border border-border bg-[#111217]/95 p-3.5 transition-colors duration-150 hover:border-primary/40 sm:p-5"
            >
              <div className="flex items-center justify-between gap-1.5">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-border bg-secondary/70 text-primary">
                  <Icon className="size-3.5" strokeWidth={1.6} />
                </span>
                <span className="truncate font-mono text-[9px] text-muted-foreground sm:text-[10px]">
                  {cap.role}
                </span>
              </div>
              <h4 className="text-xs font-medium text-foreground sm:text-sm">
                {cap.name}
              </h4>
              <p className="text-[11px] leading-relaxed text-muted-foreground sm:text-xs">
                {cap.detail}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * SECTION 4 VISUAL: The Intelligence Advantage — 3 Core Value-Creating Capabilities
 */
export function IntelligenceAdvantageGrid() {
  return (
    <div className="grid grid-cols-1 border-t border-l border-border md:grid-cols-3">
      {/* 01: Persistent Context */}
      <div className="flex min-w-0 flex-col justify-between gap-5 border-r border-b border-border bg-card/30 p-5 transition-colors duration-150 hover:bg-card/60 sm:gap-6 sm:p-7">
        <div className="flex flex-col gap-2 rounded-lg border border-border bg-[#0b0c0f] p-3.5 font-mono text-[10px]">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <span className="rounded border border-border bg-white/[0.03] px-2 py-0.5">
              Knowledge
            </span>
            <span className="rounded border border-border bg-white/[0.03] px-2 py-0.5">
              History
            </span>
            <span className="rounded border border-border bg-white/[0.03] px-2 py-0.5">
              Workflows
            </span>
          </div>
          <div className="flex items-center justify-between rounded border border-primary/40 bg-[#161522] px-2.5 py-1.5 text-foreground">
            <span>Unified workspace context</span>
            <span className="text-[#4cc38a]">Persistent</span>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="font-mono text-[11px] text-primary">01</span>
          <h3 className="text-base font-medium text-foreground">
            Persistent Context
          </h3>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Connects knowledge, interaction history, and workflows into one
            persistent workspace context, eliminating repeated re-prompting.
          </p>
        </div>
      </div>

      {/* 02: Proactive Intelligence */}
      <div className="flex min-w-0 flex-col justify-between gap-5 border-r border-b border-border bg-card/30 p-5 transition-colors duration-150 hover:bg-card/60 sm:gap-6 sm:p-7">
        <div className="flex flex-col gap-2 rounded-lg border border-border bg-[#0b0c0f] p-3.5 text-[11px]">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
              <ScanText className="size-3.5 text-primary" strokeWidth={1.6} />
              Commitment surfaced
            </span>
            <span className="font-mono text-[10px] text-primary">Thu 15:00</span>
          </div>
          <span className="font-mono text-[10px] text-muted-foreground">
            Suggested next step ready before follow-ups slip
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="font-mono text-[11px] text-primary">02</span>
          <h3 className="text-base font-medium text-foreground">
            Proactive Intelligence
          </h3>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Detects overlooked commitments across conversations and surfaces
            relevant next-step recommendations before deliverables slip.
          </p>
        </div>
      </div>

      {/* 03: Adaptive Execution */}
      <div className="flex min-w-0 flex-col justify-between gap-5 border-r border-b border-border bg-card/30 p-5 transition-colors duration-150 hover:bg-card/60 sm:gap-6 sm:p-7">
        <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-[#0b0c0f] px-3.5 py-4 font-mono text-[10px]">
          <span className="text-muted-foreground">Context</span>
          <span className="h-px flex-1 bg-white/15" />
          <span className="rounded border border-primary/40 bg-[#161522] px-2 py-0.5 text-foreground">
            Workflow
          </span>
          <span className="h-px flex-1 bg-white/15" />
          <span className="text-[#4cc38a]">Action</span>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="font-mono text-[11px] text-primary">03</span>
          <h3 className="text-base font-medium text-foreground">
            Adaptive Execution
          </h3>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Transforms workspace context into structured tasks, grounded
            responses, and repeatable workflows under human control.
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * SECTION 5 VISUAL: 4 Audited Differentiation Pillars (zero unverified Local-First / RLS claims)
 */
export function DifferentiationVisualGrid() {
  return (
    <div className="grid grid-cols-1 border-t border-l border-border md:grid-cols-2">
      {/* 01: Multi-Workspace Isolation */}
      <div className="flex min-w-0 flex-col justify-between gap-5 border-r border-b border-border bg-card/30 p-5 transition-colors duration-150 hover:bg-card/60 sm:gap-6 sm:p-7">
        <div className="flex items-center gap-2 rounded-lg border border-border bg-[#0b0c0f] p-2.5 text-[10px] sm:p-3 sm:text-[11px]">
          <span className="min-w-0 flex-1 truncate rounded border border-primary/40 bg-[#161522] px-2 py-1.5 font-mono text-foreground sm:px-2.5">
            Client A · Context
          </span>
          <Lock
            className="size-3.5 shrink-0 text-primary"
            strokeWidth={1.6}
          />
          <span className="min-w-0 flex-1 truncate rounded border border-border bg-white/[0.02] px-2 py-1.5 font-mono text-muted-foreground sm:px-2.5">
            Client B · Separate
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="font-mono text-[11px] text-primary">01</span>
          <h3 className="text-base font-medium text-foreground">
            Multi-Workspace Isolation
          </h3>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Keeps each client or team’s context, documents, and tone separate so
            work never bleeds across boundaries.
          </p>
        </div>
      </div>

      {/* 02: Proactive Intelligence */}
      <div className="flex min-w-0 flex-col justify-between gap-5 border-r border-b border-border bg-card/30 p-5 transition-colors duration-150 hover:bg-card/60 sm:gap-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-[#0b0c0f] px-3.5 py-3 text-xs">
          <span className="inline-flex items-center gap-2 text-foreground/90">
            <ScanText className="size-3.5 text-primary" strokeWidth={1.6} />
            Commitment &amp; nudge surfaced
          </span>
          <span className="shrink-0 rounded bg-primary/15 px-2 py-0.5 font-mono text-[10px] text-primary">
            Before prompt
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="font-mono text-[11px] text-primary">02</span>
          <h3 className="text-base font-medium text-foreground">
            Proactive Intelligence
          </h3>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Recognizes commitments and surfaces contextual reminders before
            deliverables slip, without waiting for manual prompts.
          </p>
        </div>
      </div>

      {/* 03: Adaptive Workflow Automation */}
      <div className="flex min-w-0 flex-col justify-between gap-5 border-r border-b border-border bg-card/30 p-5 transition-colors duration-150 hover:bg-card/60 sm:gap-6 sm:p-7">
        <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-[#0b0c0f] px-3.5 py-3 font-mono text-[11px]">
          <span className="text-muted-foreground">Context</span>
          <span className="h-px flex-1 bg-white/15" />
          <span className="rounded border border-primary/40 bg-[#161522] px-2 py-0.5 text-foreground">
            OmniFlow
          </span>
          <span className="h-px flex-1 bg-white/15" />
          <span className="text-[#4cc38a]">Action</span>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="font-mono text-[11px] text-primary">03</span>
          <h3 className="text-base font-medium text-foreground">
            Adaptive Workflow Automation
          </h3>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Connects operational knowledge to how teams actually work instead of
            forcing rigid, pre-baked templates.
          </p>
        </div>
      </div>

      {/* 04: Enterprise Security Architecture (honest status, Local-First moved to Roadmap) */}
      <div className="flex min-w-0 flex-col justify-between gap-5 border-r border-b border-border bg-card/30 p-5 transition-colors duration-150 hover:bg-card/60 sm:gap-6 sm:p-7">
        <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-[#0b0c0f] px-3.5 py-3 font-mono text-[11px]">
          <span className="inline-flex items-center gap-1.5 text-foreground">
            <Shield className="size-3.5 text-primary" strokeWidth={1.6} />
            Core Shield · RBAC
          </span>
          <span className="rounded border border-border bg-white/[0.03] px-1.5 py-0.5 text-[10px] text-muted-foreground">
            Architecture roadmap
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="font-mono text-[11px] text-primary">04</span>
          <h3 className="text-base font-medium text-foreground">
            Enterprise Security Architecture
          </h3>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Designed around controlled access, RBAC, and SOC 2 readiness, with
            private vault and local-first storage on the long-term roadmap.
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * SECTION 6 VISUAL: Bottom-Up GTM Expansion Ladder aligned with TÍNH NĂNG.md segments
 */
export function GtmExpansionMap() {
  const stages = [
    {
      phase: "Phase 1",
      title: "Individual Adoption",
      wedge: "Bottom-up wedge · Self-serve entry",
      segments: ["Freelancers", "Solopreneurs", "Creators", "Consultants"],
    },
    {
      phase: "Phase 2",
      title: "Team Expansion",
      wedge: "Multi-workspace collaboration",
      segments: ["Agencies", "B2B Sales", "RevOps", "Local Brands"],
    },
    {
      phase: "Phase 3",
      title: "Enterprise & Ecosystem",
      wedge: "Custom agents & Playbook Marketplace",
      segments: ["Enterprise", "Scale-ups", "Marketplace", "Custom Agents"],
    },
  ] as const;

  return (
    <div className="grid grid-cols-1 items-stretch gap-3 lg:grid-cols-3 lg:gap-4">
      {stages.map((st, idx) => (
        <div
          key={st.phase}
          className={cn(
            "flex h-full min-w-0 flex-col justify-between gap-5 border border-border bg-card/35 p-5 transition-colors duration-150 hover:bg-card/60 sm:gap-6 sm:p-6",
            idx === 0 && "border-primary/45 bg-[#141320]/75"
          )}
        >
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between font-mono text-[11px]">
              <span className="text-primary">{st.phase}</span>
              {idx === 0 ? (
                <span className="rounded border border-primary/40 bg-primary/15 px-1.5 py-0.5 text-[10px] text-primary">
                  Current
                </span>
              ) : (
                <span className="text-muted-foreground">0{idx + 1}</span>
              )}
            </div>
            <h3 className="text-base font-medium text-foreground">
              {st.title}
            </h3>
            <p className="text-xs text-muted-foreground">{st.wedge}</p>
          </div>

          <div className="flex flex-col gap-2 border-t border-border pt-4">
            <span className="font-mono text-[10px] text-muted-foreground">
              Target segments
            </span>
            <div className="flex flex-wrap gap-1.5">
              {st.segments.map((seg) => (
                <span
                  key={seg}
                  className="rounded-md border border-border bg-[#0b0c0f] px-2.5 py-1 text-xs text-foreground/90"
                >
                  {seg}
                </span>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
