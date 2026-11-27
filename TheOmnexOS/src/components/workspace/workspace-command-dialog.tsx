"use client";

import { useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Inbox,
  Plus,
  Search,
  Settings,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface CommandSearchItem {
  id: string;
  kind: "thread" | "doc" | "task" | "action";
  title: string;
  subtitle: string;
  workspaceId: string;
  workspaceName: string;
  onSelect: () => void;
}

interface WorkspaceCommandDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeWorkspaceName: string;
  items: CommandSearchItem[];
  onQuickAddContext: () => void;
  onOpenSettings: () => void;
}

export function WorkspaceCommandDialog({
  open,
  onOpenChange,
  activeWorkspaceName,
  items,
  onQuickAddContext,
  onOpenSettings,
}: WorkspaceCommandDialogProps) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const quickActions: CommandSearchItem[] = [
      {
        id: "action-add-context",
        kind: "action",
        title: "Add context (Manual Capture)",
        subtitle: `Paste email, notes, or message into ${activeWorkspaceName}`,
        workspaceId: "active",
        workspaceName: activeWorkspaceName,
        onSelect: () => {
          onOpenChange(false);
          onQuickAddContext();
        },
      },
      {
        id: "action-settings",
        kind: "action",
        title: "Workspace settings & AI behavior",
        subtitle: `Configure AI proactivity, sources, and permissions for ${activeWorkspaceName}`,
        workspaceId: "active",
        workspaceName: activeWorkspaceName,
        onSelect: () => {
          onOpenChange(false);
          onOpenSettings();
        },
      },
    ];

    const pool = [...quickActions, ...items];
    if (!q) return pool.slice(0, 12);
    return pool
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.workspaceName.toLowerCase().includes(q)
      )
      .slice(0, 14);
  }, [query, items, activeWorkspaceName, onOpenChange, onQuickAddContext, onOpenSettings]);

  function getIcon(kind: CommandSearchItem["kind"], id: string) {
    if (kind === "action") {
      return id === "action-settings" ? Settings : Plus;
    }
    if (kind === "doc") return BookOpen;
    if (kind === "task") return CheckCircle2;
    return Inbox;
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) setQuery("");
      }}
    >
      <DialogContent className="gap-0 overflow-hidden border-border bg-[#0b0c0f] p-0 text-foreground sm:max-w-[560px]">
        <DialogHeader className="sr-only">
          <DialogTitle>Search workspaces</DialogTitle>
          <DialogDescription>
            Search across authorized workspaces, threads, Brain Vault docs, and
            tasks.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-2 border-b border-border px-3.5 py-2.5">
          <Search
            className="size-4 shrink-0 text-muted-foreground"
            strokeWidth={1.6}
          />
          <Input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search threads, tasks, Brain Vault, or commands..."
            aria-label="Global workspace search"
            className="h-8 border-0 bg-transparent px-0 text-sm shadow-none focus-visible:ring-0"
          />
          <kbd className="rounded border border-border bg-white/[0.03] px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
            ESC
          </kbd>
        </div>

        <div className="max-h-[360px] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-1 py-8 text-center text-xs text-muted-foreground">
              <span>No results matching &ldquo;{query}&rdquo;</span>
              <span className="text-[11px] text-muted-foreground/75">
                Only authorized workspaces in this session are searched.
              </span>
            </div>
          ) : (
            <div className="flex flex-col gap-0.5">
              {filtered.map((item) => {
                const Icon = getIcon(item.kind, item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onOpenChange(false);
                      item.onSelect();
                    }}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-md px-2.5 py-2 text-left transition-colors duration-150 hover:bg-white/[0.06] focus-visible:bg-white/[0.06] focus-visible:outline-none"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                      <Icon
                        className={cn(
                          "size-3.5 shrink-0",
                          item.kind === "action"
                            ? "text-primary"
                            : "text-muted-foreground"
                        )}
                        strokeWidth={1.6}
                      />
                      <div className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate text-xs font-medium text-foreground">
                          {item.title}
                        </span>
                        <span className="truncate text-[11px] text-muted-foreground">
                          {item.subtitle}
                        </span>
                      </div>
                    </div>

                    {/* Explicit workspace isolation badge on every result */}
                    <span className="shrink-0 rounded border border-border bg-white/[0.02] px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                      {item.workspaceName}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border bg-[#090a0d] px-3.5 py-2 font-mono text-[10px] text-muted-foreground">
          <span>Shortcuts: J/K threads · E archive · C copy draft</span>
          <span>Workspace-scoped isolation</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
