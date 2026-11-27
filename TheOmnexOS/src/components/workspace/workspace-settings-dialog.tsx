"use client";

import {
  BellOff,
  CheckCircle2,
  Lock,
  ScanText,
  Sparkles,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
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
}

export function WorkspaceSettingsDialog({
  open,
  onOpenChange,
  workspaceName,
  isCompanyBrain,
  supabaseConfigured,
  aiBehavior,
  onChangeAiBehavior,
}: WorkspaceSettingsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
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

        <div className="flex max-h-[65vh] flex-col gap-5 overflow-y-auto pr-1">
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

          {/* 3. Company Brain Permissions & RLS Isolation */}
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
            onClick={() => onOpenChange(false)}
            className="cta-bone px-4 text-xs font-medium"
          >
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
