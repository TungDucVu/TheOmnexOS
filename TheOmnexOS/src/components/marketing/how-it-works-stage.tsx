"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  FileText,
  FolderLock,
  Lock,
  Mail,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface WorkflowStep {
  id: "connect" | "organize" | "detect" | "approve";
  number: string;
  name: string;
  tag: string;
  title: string;
  description: string;
}

const STEPS: readonly WorkflowStep[] = [
  {
    id: "connect",
    number: "01",
    name: "Connect",
    tag: "Setup",
    title: "Bring your tools together.",
    description:
      "Connect email, calendar, and docs. Omnex maps your active clients automatically.",
  },
  {
    id: "organize",
    number: "02",
    name: "Organize",
    tag: "Context",
    title: "Give every workspace its own brain.",
    description:
      "Keep each client’s files, history, and voice separate in its own private Brain Vault.",
  },
  {
    id: "detect",
    number: "03",
    name: "Detect",
    tag: "Intelligence",
    title: "Catch what usually slips.",
    description:
      "Surface hidden promises and follow-ups as tracked tasks with deadlines.",
  },
  {
    id: "approve",
    number: "04",
    name: "Approve",
    tag: "Action",
    title: "Move work forward in your voice.",
    description:
      "Review workspace-grounded drafts. Nothing sends until you approve.",
  },
];

export function HowItWorksStage() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDraftApproved, setIsDraftApproved] = useState(false);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const activeStep = STEPS[activeIndex];

  function selectStep(nextIndex: number) {
    const clamped = (nextIndex + STEPS.length) % STEPS.length;
    setActiveIndex(clamped);
  }

  function handleTabKeyDown(e: React.KeyboardEvent<HTMLButtonElement>, idx: number) {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      const next = (idx + 1) % STEPS.length;
      setActiveIndex(next);
      tabRefs.current[next]?.focus();
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      const prev = (idx - 1 + STEPS.length) % STEPS.length;
      setActiveIndex(prev);
      tabRefs.current[prev]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      setActiveIndex(0);
      tabRefs.current[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      const last = STEPS.length - 1;
      setActiveIndex(last);
      tabRefs.current[last]?.focus();
    }
  }

  return (
    <div className="grid grid-cols-1 border border-border bg-card/30 lg:grid-cols-12">
      {/* Mobile Compact Step Switcher (< lg): keeps active step + preview visible together */}
      <div className="flex flex-col border-b border-border lg:hidden">
        <div
          role="tablist"
          aria-label="How Omnex works steps"
          className="grid grid-cols-4 border-b border-border bg-[#090a0d]"
        >
          {STEPS.map((step, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={step.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => selectStep(idx)}
                className={cn(
                  "relative flex cursor-pointer flex-col items-center gap-0.5 border-r border-border px-2 py-2.5 text-center transition-colors duration-150 last:border-r-0",
                  isActive
                    ? "bg-card/70 text-foreground"
                    : "text-muted-foreground hover:bg-card/40 hover:text-foreground"
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute right-0 bottom-0 left-0 h-0.5 transition-colors duration-150",
                    isActive ? "bg-primary" : "bg-transparent"
                  )}
                />
                <span
                  className={cn(
                    "font-mono text-[10px] tabular-nums",
                    isActive ? "text-primary" : "text-muted-foreground"
                  )}
                >
                  {step.number}
                </span>
                <span className="text-xs font-medium">{step.name}</span>
              </button>
            );
          })}
        </div>
        <div className="flex flex-col gap-1 bg-card/40 px-4 py-3.5">
          <span className="text-sm font-medium text-foreground">
            {activeStep.title}
          </span>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {activeStep.description}
          </p>
        </div>
      </div>

      {/* Desktop Left Column (5/12): Interactive Step Rail (WAI-ARIA Tablist) */}
      <div
        role="tablist"
        aria-label="How Omnex works steps"
        className="hidden flex-col border-r border-border lg:col-span-5 lg:flex"
      >
        {STEPS.map((step, idx) => {
          const isActive = idx === activeIndex;

          return (
            <button
              key={step.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              id={`how-tab-${step.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`how-panel-${step.id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => selectStep(idx)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              className={cn(
                "relative flex flex-1 cursor-pointer flex-col justify-center gap-1.5 border-b border-border px-5 py-4 text-left transition-colors duration-150 last:border-b-0 focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/60",
                isActive
                  ? "bg-card/60"
                  : "bg-transparent hover:bg-card/50"
              )}
            >
              {/* Active left hairline accent */}
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-0 bottom-0 left-0 w-0.5 transition-colors duration-200",
                  isActive ? "bg-primary" : "bg-transparent"
                )}
              />

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      "font-mono text-xs tabular-nums transition-colors duration-150",
                      isActive ? "text-primary" : "text-muted-foreground"
                    )}
                  >
                    {step.number}
                  </span>
                  <span
                    className={cn(
                      "text-sm font-medium transition-colors duration-150",
                      isActive ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    {step.name}
                  </span>
                </div>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {step.tag}
                </span>
              </div>

              <div className="flex flex-col gap-0.5 pl-7">
                <span
                  className={cn(
                    "text-[13px] font-medium transition-colors duration-150",
                    isActive ? "text-foreground" : "text-foreground/80"
                  )}
                >
                  {step.title}
                </span>
                <p
                  className={cn(
                    "text-[11px] leading-relaxed transition-colors duration-150",
                    isActive
                      ? "text-muted-foreground"
                      : "text-muted-foreground/75"
                  )}
                >
                  {step.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Right Column (7/12): Continuous Nova Retail Miniature Product Stage */}
      <div
        id={`how-panel-${activeStep.id}`}
        role="tabpanel"
        aria-labelledby={`how-tab-${activeStep.id}`}
        className="flex min-h-[340px] flex-col justify-between bg-[#0b0c0f] lg:col-span-7 lg:h-full"
      >
        {/* Top Stage Chrome */}
        <div className="flex items-center justify-between gap-2 border-b border-border bg-card/40 px-4 py-2.5 sm:px-5 sm:py-3">
          <div className="flex items-center gap-2">
            <Image
              src="/brand/theomnex-mark.png"
              alt="TheOmnexOS"
              width={16}
              height={16}
              className="size-4 shrink-0 object-contain"
            />
            <span className="text-xs font-medium text-foreground">
              Nova Retail
            </span>
            <span className="hidden rounded border border-border bg-background/70 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline-block">
              Demo workspace
            </span>
          </div>
          <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
            Step {activeStep.number} / 04 · {activeStep.name}
          </span>
        </div>

        {/* Stage Canvas (morphs per active step) */}
        <div
          key={activeStep.id}
          className="animate-pane-enter flex flex-1 flex-col justify-center gap-4 px-4 py-5 sm:px-7 sm:py-6 motion-reduce:animate-none"
        >
          {activeStep.id === "connect" ? (
            <>
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[11px] text-primary">
                  A client email arrives
                </span>
                <h3 className="text-base font-medium text-foreground">
                  Email · Revised CPA campaign budget
                </h3>
              </div>

              <div className="flex flex-col gap-3 rounded-lg border border-white/[0.09] bg-[#14151b] p-4">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-2 font-medium text-foreground">
                    <Mail className="size-3.5 text-primary" strokeWidth={1.6} />
                    Marcus · Nova Retail
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    10:14 AM
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  &ldquo;Before our Thursday review, can you send the revised
                  CPA plan before Thu 3 PM and confirm logo v2.4 is cleared for
                  the Q4 banners?&rdquo;
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {[
                  { icon: Mail, label: "Email thread", meta: "Captured" },
                  { icon: Calendar, label: "Thu review", meta: "Linked" },
                  { icon: FileText, label: "Workspace docs", meta: "Indexed" },
                ].map((src) => {
                  const Icon = src.icon;
                  return (
                    <div
                      key={src.label}
                      className="flex flex-col gap-1 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2.5"
                    >
                      <div className="flex items-center gap-1.5 text-[11px] font-medium text-foreground/90">
                        <Icon
                          className="size-3 text-muted-foreground"
                          strokeWidth={1.6}
                        />
                        <span className="truncate">{src.label}</span>
                      </div>
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {src.meta}
                      </span>
                    </div>
                  );
                })}
              </div>
            </>
          ) : null}

          {activeStep.id === "organize" ? (
            <>
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[11px] text-primary">
                  Routed to the right Brain Vault
                </span>
                <h3 className="text-base font-medium text-foreground">
                  Nova Retail context assembled
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                <div className="flex flex-col gap-2.5 rounded-lg border border-primary/45 bg-[#161522] p-4 sm:col-span-8">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-xs font-medium text-foreground">
                      <FolderLock
                        className="size-3.5 text-primary"
                        strokeWidth={1.6}
                      />
                      Nova Retail · Brain Vault
                    </span>
                    <span className="font-mono text-[10px] text-[#4cc38a]">
                      Active
                    </span>
                  </div>

                  <div className="flex flex-col gap-1.5 border-t border-white/[0.07] pt-2.5 text-xs">
                    <div className="flex items-center justify-between text-foreground/90">
                      <span className="flex items-center gap-1.5 font-mono text-[11px]">
                        <FileText
                          className="size-3 text-primary"
                          strokeWidth={1.6}
                        />
                        Q4_Brief.md
                      </span>
                      <span className="font-mono text-[10px] text-muted-foreground">
                        Primary doc
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-muted-foreground">
                      <span className="text-[11px]">Writing preference</span>
                      <span className="font-mono text-[10px] text-foreground/85">
                        Direct · concise
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-muted-foreground">
                      <span className="text-[11px]">Client history</span>
                      <span className="font-mono text-[10px] tabular-nums">
                        14 threads
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-2 rounded-lg border border-white/[0.06] bg-white/[0.02] p-4 opacity-70 sm:col-span-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-foreground/80">
                      Acme Corp
                    </span>
                    <Lock
                      className="size-3 text-muted-foreground"
                      strokeWidth={1.6}
                    />
                  </div>
                  <p className="text-[11px] leading-snug text-muted-foreground">
                    Your workspaces stay separate.
                  </p>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    Separate vault
                  </span>
                </div>
              </div>
            </>
          ) : null}

          {activeStep.id === "detect" ? (
            <>
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[11px] text-primary">
                  Commitment surfaced automatically
                </span>
                <h3 className="text-base font-medium text-foreground">
                  2 Ghost Tasks extracted from Marcus’s thread
                </h3>
              </div>

              <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
                &ldquo;...can you{" "}
                <span className="rounded bg-primary/20 px-1 py-0.5 text-foreground">
                  send the revised CPA plan before Thu 3 PM
                </span>{" "}
                and{" "}
                <span className="rounded bg-primary/15 px-1 py-0.5 text-foreground/90">
                  confirm logo v2.4
                </span>{" "}
                for the Q4 banners?&rdquo;
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-3 rounded-lg border border-primary/45 bg-[#161522] px-3.5 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <Sparkles
                      className="size-3.5 shrink-0 text-primary"
                      strokeWidth={1.6}
                    />
                    <div className="flex flex-col">
                      <span className="text-xs font-medium text-foreground">
                        Send revised CPA plan
                      </span>
                      <span className="font-mono text-[10px] text-muted-foreground">
                        Nova Retail · From Marcus
                      </span>
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded border border-primary/35 bg-primary/10 px-2 py-0.5 font-mono text-[10px] tabular-nums text-primary">
                    <Clock className="size-2.5" strokeWidth={1.75} />
                    Thu 15:00
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3.5 py-2">
                  <span className="text-xs text-foreground/85">
                    Confirm logo v2.4 clearance
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    Before Thu review
                  </span>
                </div>
              </div>
            </>
          ) : null}

          {activeStep.id === "approve" ? (
            <>
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[11px] text-primary">
                  Reply drafted in your voice
                </span>
                <h3 className="text-base font-medium text-foreground">
                  Re: Revised CPA campaign budget
                </h3>
              </div>

              <div className="flex flex-col gap-3 rounded-lg border border-white/[0.09] bg-[#14151b] p-4">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-mono text-muted-foreground">
                    Grounded in Q4_Brief.md · Direct tone
                  </span>
                  <span
                    className={cn(
                      "font-mono text-[10px] transition-colors duration-200",
                      isDraftApproved ? "text-[#4cc38a]" : "text-primary"
                    )}
                  >
                    {isDraftApproved ? "Approved" : "Draft ready"}
                  </span>
                </div>

                <p className="text-xs leading-relaxed text-foreground/90">
                  Hi Marcus, the revised CPA plan will be in your inbox before
                  Thu 3 PM. Logo v2.4 is cleared for the Q4 banners per our
                  latest brief.
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-3">
                  <span className="font-mono text-[10px] text-muted-foreground">
                    Demo preview · does not send email
                  </span>

                  <button
                    type="button"
                    onClick={() => setIsDraftApproved((prev) => !prev)}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                      isDraftApproved
                        ? "border-[#4cc38a]/40 bg-[#4cc38a]/15 text-[#4cc38a]"
                        : "border-primary/45 bg-primary/15 text-foreground hover:bg-primary/25"
                    )}
                  >
                    <Check className="size-3.5" strokeWidth={2} />
                    <span>
                      {isDraftApproved ? "Approved (demo)" : "Approve draft"}
                    </span>
                  </button>
                </div>
              </div>
            </>
          ) : null}
        </div>

        {/* Bottom Step Controls */}
        <div className="flex items-center justify-between gap-3 border-t border-border bg-card/30 px-5 py-3">
          <div className="flex items-center gap-1.5">
            {STEPS.map((step, idx) => (
              <span
                key={step.id}
                aria-hidden="true"
                className={cn(
                  "h-1 rounded-full transition-[width,background-color] duration-200",
                  idx === activeIndex
                    ? "w-5 bg-primary"
                    : "w-1.5 bg-white/15"
                )}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => selectStep(activeIndex - 1)}
              disabled={activeIndex === 0}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-white/[0.02] px-2.5 py-1 text-xs text-muted-foreground transition-colors duration-150 hover:bg-white/[0.06] hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
            >
              <ArrowLeft className="size-3" strokeWidth={1.75} />
              <span>Previous</span>
            </button>
            <button
              type="button"
              onClick={() => selectStep(activeIndex + 1)}
              disabled={activeIndex === STEPS.length - 1}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
            >
              <span>Next step</span>
              <ArrowRight className="size-3" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
