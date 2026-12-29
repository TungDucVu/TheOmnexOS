"use client";

import { useState } from "react";
import {
  AlertTriangle,
  BellOff,
  CheckCircle2,
  Compass,
  Lock,
  ScanText,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export type WorkspaceAiBehavior = "quiet" | "balanced" | "proactive";

const AI_BEHAVIOR_OPTIONS: readonly {
  id: WorkspaceAiBehavior;
  title: string;
  description: string;
  icon: typeof BellOff;
}[] = [
  {
    id: "quiet",
    title: "Quiet",
    description: "Only responds when you explicitly ask.",
    icon: BellOff,
  },
  {
    id: "balanced",
    title: "Balanced",
    description: "Suggests relevant context and drafts while you work.",
    icon: ScanText,
  },
  {
    id: "proactive",
    title: "Proactive",
    description:
      "Surfaces potential commitments, tasks, and upcoming deadlines for review.",
    icon: Sparkles,
  },
];

const SOURCE_INTEGRATIONS = [
  {
    name: "Brain Vault & Manual Capture",
    status: "Available",
    available: true,
    detail: "Paste emails, meeting notes, and messages directly in this workspace.",
  },
  {
    name: "Gmail",
    status: "In development",
    available: false,
    detail: "Direct inbox sync and draft push coming next.",
  },
  {
    name: "Slack",
    status: "In development",
    available: false,
    detail: "Channel commitment detection coming next.",
  },
  {
    name: "Google Calendar & Notion",
    status: "In development",
    available: false,
    detail: "Two-way calendar scheduling and wiki sync coming next.",
  },
] as const;

interface WorkspaceSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspaceName: string;
  isCompanyBrain: boolean;
  supabaseConfigured: boolean;
  aiBehavior: WorkspaceAiBehavior;
  onChangeAiBehavior: (next: WorkspaceAiBehavior) => void;
  onReplayTour?: () => void;
  onDeleteWorkspace?: () => Promise<void> | void;
}

export function WorkspaceSettingsDialog({
  open,
  onOpenChange,
  workspaceName,
  isCompanyBrain,
  supabaseConfigured,
  aiBehavior,
  onChangeAiBehavior,
  onReplayTour,
  onDeleteWorkspace,
}: WorkspaceSettingsDialogProps) {
  const [deleteStep, setDeleteStep] = useState<"idle" | "step1" | "step2">(
    "idle"
  );
  const [confirmName, setConfirmName] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  function handleDialogOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setDeleteStep("idle");
      setConfirmName("");
      setIsDeleting(false);
    }
    onOpenChange(nextOpen);
  }

  const nameMatches = confirmName.trim() === workspaceName.trim();

  async function handleConfirmDelete() {
    if (!onDeleteWorkspace || !nameMatches || isDeleting) return;
    setIsDeleting(true);
    try {
      await onDeleteWorkspace();
      setDeleteStep("idle");
      setConfirmName("");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleDialogOpenChange}>
      <DialogContent className="border-border bg-[#0b0c0f] text-foreground sm:max-w-[580px]">
        <DialogHeader>
          <div className="flex items-center justify-between gap-2 pr-6">
            <span className="font-mono text-[11px] text-primary">
              Workspace settings
            </span>
            <span className="rounded border border-border bg-white/[0.02] px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
              {workspaceName} · {isCompanyBrain ? "Company Brain" : "Personal Brain"}
            </span>
          </div>
          <DialogTitle className="text-base font-medium">
            AI behavior, sources &amp; isolation
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Settings apply strictly to {workspaceName} and never affect your
            other workspaces.
          </DialogDescription>
        </DialogHeader>

        <div className="no-scrollbar flex max-h-[65vh] flex-col gap-5 overflow-y-auto pr-1">
          {/* 1. AI Behavior */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-foreground">
              AI behavior
            </span>
            <div className="flex flex-col gap-1.5">
              {AI_BEHAVIOR_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = aiBehavior === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeAiBehavior(opt.id)}
                    className={cn(
                      "flex cursor-pointer items-start gap-2.5 rounded-lg border p-2.5 text-left transition-colors duration-150",
                      active
                        ? "border-primary/45 bg-primary/[0.08]"
                        : "border-border bg-white/[0.015] hover:border-white/20"
                    )}
                  >
                    <Icon
                      className={cn(
                        "mt-0.5 size-3.5 shrink-0",
                        active ? "text-primary" : "text-muted-foreground"
                      )}
                      strokeWidth={1.6}
                    />
                    <div className="flex flex-col gap-0.5">
                      <span className="text-xs font-medium text-foreground">
                        {opt.title}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {opt.description}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Connected Sources */}
          <div className="flex flex-col gap-2 border-t border-border pt-4">
            <span className="text-xs font-medium text-foreground">
              Connected sources
            </span>
            <div className="flex flex-col gap-1.5">
              {SOURCE_INTEGRATIONS.map((src) => (
                <div
                  key={src.name}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border bg-white/[0.015] px-3 py-2"
                >
                  <div className="flex min-w-0 flex-col">
                    <span className="text-xs font-medium text-foreground">
                      {src.name}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      {src.detail}
                    </span>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded border px-1.5 py-0.5 font-mono text-[10px]",
                      src.available
                        ? "border-[#4cc38a]/35 bg-[#4cc38a]/10 text-[#4cc38a]"
                        : "border-border bg-white/[0.02] text-muted-foreground"
                    )}
                  >
                    {src.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* 2.5. Workspace Walkthrough */}
          {onReplayTour ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-white/[0.02] px-3 py-2.5">
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="text-xs font-medium text-foreground">
                  Workspace walkthrough
                </span>
                <span className="text-[11px] text-muted-foreground">
                  Review the 5-step spotlight guide: Brain Vault → Analyze SOP →
                  Scan Ghost Tasks → To-do → Generate Draft.
                </span>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onReplayTour}
                className="h-7 shrink-0 gap-1.5 px-2.5 text-xs"
              >
                <Compass className="size-3.5 text-primary" strokeWidth={1.6} />
                <span>Replay workspace tour</span>
              </Button>
            </div>
          ) : null}

          {/* 3. Danger Zone: 2-step Workspace Deletion */}
          {onDeleteWorkspace ? (
            <div className="flex flex-col gap-2.5 border-t border-destructive/25 pt-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-destructive">
                  <AlertTriangle className="size-3.5" strokeWidth={1.6} />
                  <span>Danger zone</span>
                </span>
              </div>

              {deleteStep === "idle" ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/25 bg-destructive/[0.04] px-3 py-2.5">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-xs font-medium text-foreground">
                      Delete this workspace
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      Permanently remove {workspaceName} and all of its threads,
                      Brain Vault docs, and tasks.
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setDeleteStep("step1")}
                    className="h-7 shrink-0 gap-1.5 border-destructive/40 bg-transparent px-2.5 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="size-3" strokeWidth={1.6} />
                    <span>Delete workspace</span>
                  </Button>
                </div>
              ) : null}

              {deleteStep === "step1" ? (
                <div className="flex flex-col gap-3 rounded-lg border border-destructive/40 bg-destructive/[0.07] p-3">
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-medium text-foreground">
                      Are you sure you want to delete &ldquo;{workspaceName}&rdquo;?
                    </span>
                    <span className="text-[11px] leading-relaxed text-muted-foreground">
                      This action cannot be undone. Every thread, Brain Vault
                      document, Ghost Task, and To-do item inside this workspace
                      will be permanently deleted.
                    </span>
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteStep("idle")}
                      className="h-7 px-2.5 text-xs"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setConfirmName("");
                        setDeleteStep("step2");
                      }}
                      className="h-7 border-destructive/50 bg-destructive/15 px-3 text-xs text-destructive hover:bg-destructive/25 hover:text-destructive"
                    >
                      Yes, I&apos;m sure
                    </Button>
                  </div>
                </div>
              ) : null}

              {deleteStep === "step2" ? (
                <div className="flex flex-col gap-3 rounded-lg border border-destructive/50 bg-destructive/[0.09] p-3">
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-medium text-foreground">
                      Final confirmation
                    </span>
                    <span className="text-[11px] leading-relaxed text-muted-foreground">
                      Type{" "}
                      <span className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-foreground">
                        {workspaceName}
                      </span>{" "}
                      below to permanently delete this workspace.
                    </span>
                  </div>
                  <Input
                    value={confirmName}
                    onChange={(e) => setConfirmName(e.target.value)}
                    placeholder={workspaceName}
                    aria-label="Type workspace name to confirm deletion"
                    disabled={isDeleting}
                    className="h-8 border-destructive/35 bg-[#090a0d] text-xs"
                  />
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={isDeleting}
                      onClick={() => {
                        setDeleteStep("idle");
                        setConfirmName("");
                      }}
                      className="h-7 px-2.5 text-xs"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      disabled={!nameMatches || isDeleting}
                      onClick={() => void handleConfirmDelete()}
                      className="h-7 gap-1.5 px-3 text-xs"
                    >
                      {isDeleting ? (
                        <Spinner data-icon="inline-start" />
                      ) : (
                        <Trash2 className="size-3" strokeWidth={1.6} />
                      )}
                      <span>Permanently delete</span>
                    </Button>
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          {/* 4. Company Brain Permissions & RLS Isolation */}
          <div className="flex flex-col gap-2 border-t border-border pt-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
                {isCompanyBrain ? (
                  <Users className="size-3.5 text-primary" strokeWidth={1.6} />
                ) : (
                  <Lock className="size-3.5 text-[#4cc38a]" strokeWidth={1.6} />
                )}
                <span>
                  {isCompanyBrain
                    ? "Company Brain permissions & isolation"
                    : "Personal Brain isolation"}
                </span>
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#4cc38a]">
                <CheckCircle2 className="size-3" strokeWidth={1.8} />
                <span>
                  {supabaseConfigured ? "PostgreSQL RLS active" : "Sandbox isolated"}
                </span>
              </span>
            </div>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              {supabaseConfigured
                ? "All threads, Brain Vault documents, tasks, and drafts are isolated at the database layer via server-verified JWT and PostgreSQL Row Level Security."
                : "In dev sandbox mode, mock data is strictly partitioned by workspace ID (dev-personal vs dev-company). Production enforces server-side JWT + PostgreSQL RLS."}
            </p>
            {isCompanyBrain ? (
              <div className="flex items-center justify-between rounded-lg border border-border bg-white/[0.015] px-3 py-2 text-[11px]">
                <span className="text-muted-foreground">
                  Team roles: Owner · Member · Viewer
                </span>
                <span className="font-mono text-[10px] text-muted-foreground">
                  Team invites in beta
                </span>
              </div>
            ) : null}
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            size="sm"
            onClick={() => handleDialogOpenChange(false)}
            className="cta-bone px-4 text-xs font-medium"
          >
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
