"use client";

import Image from "next/image";
import {
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  FileText,
  Inbox,
  Lock,
  ScanText,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { slugifyWorkspaceName } from "@/lib/workspace-routing";

export type BrainMode = "personal" | "company";
export type AiProactivity = "quiet" | "balanced" | "proactive";
export type OnboardingStep = 1 | 2 | 3 | 4 | 5;

interface OnboardingVisualStageProps {
  visible?: boolean;
  step: OnboardingStep;
  isFinishing?: boolean;
  brainMode: BrainMode | null;
  workspaceName: string;
  userNameOrRole: string;
  roleLabel: string;
  teamSize?: string;
  noteTitle: string;
  noteContent: string;
  proactivity: AiProactivity;
}

export function OnboardingVisualStage({
  visible = true,
  step,
  isFinishing = false,
  brainMode,
  workspaceName,
  userNameOrRole,
  roleLabel,
  teamSize = "",
  noteTitle,
  noteContent,
  proactivity,
}: OnboardingVisualStageProps) {
  const effectiveBrain: BrainMode = brainMode ?? "personal";
  const displayName =
    workspaceName.trim() ||
    (effectiveBrain === "company" ? "Agency: Nova" : "Solo: Consulting");
  const slug = slugifyWorkspaceName(displayName);
  const hasNote = Boolean(noteContent.trim());

  const sidebarItems =
    effectiveBrain === "company"
      ? [
          { label: "Incoming threads", icon: Inbox, active: step === 5 || isFinishing },
          { label: "Shared Brain Vault", icon: BookOpen, active: step === 4 },
          { label: "Team Calendar", icon: Calendar, active: false },
          { label: "To-do", icon: CheckCircle2, active: false },
          { label: "Team members", icon: Users, active: step === 2 || step === 3 },
        ]
      : [
          { label: "Incoming threads", icon: Inbox, active: step === 5 || isFinishing },
          { label: "Brain Vault", icon: BookOpen, active: step === 4 },
          { label: "Calendar", icon: Calendar, active: false },
          { label: "To-do", icon: CheckCircle2, active: step === 2 || step === 3 },
        ];

  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative hidden w-1/2 shrink-0 flex-col items-center justify-center overflow-hidden border-l px-10 py-12 motion-reduce:transition-none lg:flex xl:px-14",
        visible
          ? "border-border bg-[#090a0d] opacity-100 transition-[opacity,border-color,background-color] delay-150 duration-[760ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
          : "pointer-events-none border-transparent bg-transparent opacity-0 transition-none"
      )}
    >
      {/* Continuous Live Workspace Preview — full window fades cleanly on step transitions */}
      {visible ? (
      <div
        key={isFinishing ? "finishing" : step}
        className="animate-pane-fade-only flex w-full max-w-[540px] flex-col"
      >
        {/* Quiet label */}
        <div className="mb-3 flex items-center justify-between text-[11px] text-muted-foreground">
          <span className="font-mono">Live workspace preview</span>
          <span className="font-mono text-muted-foreground/75">
            theomnexlabs.com/
            <span className="text-foreground/90">{slug}</span>/workspace
          </span>
        </div>

        {/* Real-App Workspace Surface */}
        <div className="overflow-hidden rounded-xl border border-border bg-[#0b0c0f]">
          {/* Top Workspace Bar */}
          <div className="flex items-center justify-between gap-3 border-b border-border bg-[#090a0d] px-4 py-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <Image
                src="/brand/theomnex-mark.png"
                alt=""
                width={15}
                height={15}
                className="size-3.5 shrink-0 object-contain"
              />
              <span className="truncate text-xs font-medium text-foreground">
                {displayName}
              </span>
              <span className="shrink-0 rounded border border-border bg-white/[0.02] px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                {effectiveBrain === "company" ? "Company Brain" : "Personal Brain"}
              </span>
            </div>

            {isFinishing ? (
              <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] text-[#4cc38a]">
                <Check className="size-3" strokeWidth={2.2} />
                Ready
              </span>
            ) : (
              <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] text-muted-foreground">
                <Lock className="size-2.5 text-[#4cc38a]" strokeWidth={1.7} />
                Private
              </span>
            )}
          </div>

          {/* Real 2-Pane Interior: Slim Rail | Contextual Active Pane */}
          <div className="grid min-h-[340px] grid-cols-[164px_1fr]">
            {/* Slim Left Rail */}
            <div className="flex flex-col justify-between border-r border-border bg-[#090a0d] p-2.5">
              <div className="flex flex-col gap-0.5">
                {sidebarItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className={cn(
                        "flex h-7 items-center gap-2 rounded-md px-2 text-[11px] transition-colors duration-150",
                        item.active
                          ? "bg-white/[0.07] font-medium text-foreground"
                          : "text-muted-foreground"
                      )}
                    >
                      <Icon
                        className={cn(
                          "size-3.5 shrink-0",
                          item.active ? "text-primary" : "text-muted-foreground/75"
                        )}
                        strokeWidth={1.5}
                      />
                      <span className="truncate">{item.label}</span>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-col gap-0.5 border-t border-border px-2 pt-2.5 font-mono text-[10px] text-muted-foreground">
                <span className="truncate text-foreground/80">
                  {userNameOrRole.trim() ||
                    (effectiveBrain === "company" ? "Team owner" : "Personal")}
                </span>
                <span className="capitalize">AI: {proactivity}</span>
              </div>
            </div>

            {/* Right Contextual Content Pane (morphs with user choices) */}
            <div
              key={`preview-${isFinishing ? "done" : step}-${effectiveBrain}-${proactivity}`}
              className="animate-pane-fade-only flex flex-col justify-between bg-[#0e0f14] p-5"
            >
              {/* STEP 2: Personal vs Company Brain Structure */}
              {!isFinishing && step === 2 ? (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1 border-b border-border pb-3">
                    <span className="font-mono text-[10px] text-primary">
                      Workspace structure
                    </span>
                    <span className="text-sm font-medium text-foreground">
                      {effectiveBrain === "company"
                        ? "Company Brain layout"
                        : "Personal Brain layout"}
                    </span>
                  </div>

                  <div className="flex flex-col divide-y divide-border/70 text-xs">
                    {(effectiveBrain === "company"
                      ? [
                          { k: "Scope", v: "Shared across team workspaces" },
                          { k: "Brain Vault", v: "Company SOPs, briefs & playbooks" },
                          { k: "Access", v: "Invite teammates after setup" },
                        ]
                      : [
                          { k: "Scope", v: "Isolated per client or project" },
                          { k: "Brain Vault", v: "Personal notes, briefs & tone" },
                          { k: "Access", v: "Private to your account" },
                        ]
                    ).map((row) => (
                      <div
                        key={row.k}
                        className="flex items-center justify-between gap-3 py-2.5"
                      >
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {row.k}
                        </span>
                        <span className="text-right text-foreground/90">
                          {row.v}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* STEP 3: Live Workspace Identity & Profile */}
              {!isFinishing && step === 3 ? (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1 border-b border-border pb-3">
                    <span className="font-mono text-[10px] text-primary">
                      Workspace identity
                    </span>
                    <span className="truncate text-sm font-medium text-foreground">
                      {displayName}
                    </span>
                  </div>

                  <div className="flex flex-col divide-y divide-border/70 text-xs">
                    <div className="flex items-center justify-between gap-3 py-2.5">
                      <span className="font-mono text-[11px] text-muted-foreground">
                        URL
                      </span>
                      <span className="truncate font-mono text-[11px] text-foreground">
                        /{slug}/workspace
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 py-2.5">
                      <span className="font-mono text-[11px] text-muted-foreground">
                        Brain
                      </span>
                      <span className="text-foreground/90">
                        {effectiveBrain === "company"
                          ? "Company Brain"
                          : "Personal Brain"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 py-2.5">
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {effectiveBrain === "company" ? "Role" : "Owner"}
                      </span>
                      <span className="truncate text-foreground/90">
                        {userNameOrRole.trim() || "Not specified"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 py-2.5">
                      <span className="font-mono text-[11px] text-muted-foreground">
                        Focus
                      </span>
                      <span className="truncate text-foreground/90">
                        {roleLabel}
                        {teamSize ? ` · ${teamSize}` : ""}
                      </span>
                    </div>
                  </div>
                </div>
              ) : null}

              {/* STEP 4: Live Brain Vault Document Preview */}
              {!isFinishing && step === 4 ? (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
                    <span className="inline-flex min-w-0 items-center gap-1.5 font-mono text-xs font-medium text-foreground">
                      <FileText
                        className="size-3.5 shrink-0 text-primary"
                        strokeWidth={1.6}
                      />
                      <span className="truncate">
                        {noteTitle.trim() || "Untitled_Note.md"}
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                      {hasNote ? "Saved to vault" : "Empty"}
                    </span>
                  </div>

                  {hasNote ? (
                    <p className="whitespace-pre-wrap text-xs leading-relaxed text-foreground/85">
                      {noteContent}
                    </p>
                  ) : (
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      No initial context added yet. You can paste notes or
                      upload documents inside Brain Vault anytime.
                    </p>
                  )}
                </div>
              ) : null}

              {/* STEP 5: Live AI Behavior Response Preview */}
              {!isFinishing && step === 5 ? (
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between border-b border-border pb-3">
                    <span className="font-mono text-[10px] text-muted-foreground">
                      Sample thread response
                    </span>
                    <span className="font-mono text-[10px] capitalize text-primary">
                      {proactivity}
                    </span>
                  </div>

                  <p className="border-l-2 border-border pl-3 text-xs leading-relaxed text-muted-foreground">
                    &ldquo;Can you share the revised plan before Thu 3 PM?&rdquo;
                  </p>

                  <div className="flex flex-col gap-1.5 border-t border-border pt-3">
                    {proactivity === "quiet" ? (
                      <>
                        <span className="text-xs font-medium text-foreground">
                          Standing by
                        </span>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          Omnex keeps this thread indexed and waits until you
                          ask for a draft or summary.
                        </p>
                      </>
                    ) : proactivity === "balanced" ? (
                      <>
                        <span className="text-xs font-medium text-foreground">
                          Draft suggested in thread
                        </span>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          Prepares a grounded reply using{" "}
                          <span className="font-mono text-foreground/90">
                            {noteTitle.trim() || "your Brain Vault"}
                          </span>{" "}
                          for your review.
                        </p>
                      </>
                    ) : (
                      <>
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
                          <ScanText
                            className="size-3.5 text-primary"
                            strokeWidth={1.6}
                          />
                          Ghost Task surfaced · Thu 3 PM
                        </span>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          Highlights the deadline, queues a task, and drafts a
                          reply waiting for your approval.
                        </p>
                      </>
                    )}
                  </div>
                </div>
              ) : null}

              {/* FINISHING STATE */}
              {isFinishing ? (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2 border-b border-border pb-3 text-xs font-medium text-foreground">
                    <CheckCircle2
                      className="size-4 text-[#4cc38a]"
                      strokeWidth={1.8}
                    />
                    <span>Workspace initialized</span>
                  </div>
                  <div className="flex flex-col gap-1.5 text-xs text-muted-foreground">
                    <span>
                      Workspace:{" "}
                      <span className="text-foreground">{displayName}</span>
                    </span>
                    <span>
                      Context:{" "}
                      <span className="text-foreground">
                        {hasNote
                          ? noteTitle.trim() || "Initial note"
                          : "Add inside Brain Vault"}
                      </span>
                    </span>
                    <span>
                      AI behavior:{" "}
                      <span className="capitalize text-foreground">
                        {proactivity}
                      </span>
                    </span>
                  </div>
                </div>
              ) : null}

              {/* Quiet bottom bar */}
              <div className="flex items-center justify-between border-t border-border/70 pt-3 font-mono text-[10px] text-muted-foreground">
                <span>Human approval required</span>
                <span>Isolated vault</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      ) : null}
    </div>
  );
}
