"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Check,
  Clock,
  Pencil,
  RotateCcw,
  ScanText,
  ShieldAlert,
  Sparkles,
  Trash2,
  UserCheck,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
  VAULT_RULE_TYPE_META,
  type ManagedVaultRule,
  type VaultRuleConflict,
} from "@/lib/vault-rules";
import { cn } from "@/lib/utils";

export interface VaultRuleEditPatch {
  title: string;
  triggerCondition: string;
  expectedAction: string;
  defaultOwner: string | null;
}

interface VaultRulesPanelProps {
  docId: string | null;
  docName: string | null;
  rules: ManagedVaultRule[];
  conflicts: Map<string, VaultRuleConflict[]>;
  isAnalyzing: boolean;
  analyzeError: string | null;
  highlightedRuleId: string | null;
  onHighlightRule: (ruleId: string | null) => void;
  onFocusSnippet: (ruleId: string) => void;
  onAnalyze: () => void;
  onToggleActive: (ruleId: string, nextActive: boolean) => void;
  onSaveEdit: (ruleId: string, patch: VaultRuleEditPatch) => void;
  onDismiss: (ruleId: string) => void;
  onRestore: (ruleId: string) => void;
  onDelete: (ruleId: string) => void;
  disabled?: boolean;
}

export function VaultRulesPanel({
  docId,
  docName,
  rules,
  conflicts,
  isAnalyzing,
  analyzeError,
  highlightedRuleId,
  onHighlightRule,
  onFocusSnippet,
  onAnalyze,
  onToggleActive,
  onSaveEdit,
  onDismiss,
  onRestore,
  onDelete,
  disabled = false,
}: VaultRulesPanelProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editTrigger, setEditTrigger] = useState("");
  const [editAction, setEditAction] = useState("");
  const [editOwner, setEditOwner] = useState("");
  const [showDismissed, setShowDismissed] = useState(false);

  const visibleRules = rules.filter((r) => r.reviewStatus !== "dismissed");
  const dismissedRules = rules.filter((r) => r.reviewStatus === "dismissed");
  const activeCount = visibleRules.filter(
    (r) => r.isActive && r.reviewStatus === "approved"
  ).length;
  const pendingCount = visibleRules.filter(
    (r) => !r.isActive || r.reviewStatus !== "approved"
  ).length;
  const conflictCount = visibleRules.filter(
    (r) => (conflicts.get(r.id)?.length ?? 0) > 0
  ).length;

  function beginEdit(rule: ManagedVaultRule) {
    setEditingId(rule.id);
    setEditTitle(rule.title);
    setEditTrigger(rule.triggerCondition);
    setEditAction(rule.expectedAction);
    setEditOwner(rule.defaultOwner ?? "");
  }

  function submitEdit(ruleId: string) {
    const trimmedTitle = editTitle.trim();
    const trimmedTrigger = editTrigger.trim();
    const trimmedAction = editAction.trim();
    if (!trimmedTitle || !trimmedTrigger || !trimmedAction) return;
    onSaveEdit(ruleId, {
      title: trimmedTitle,
      triggerCondition: trimmedTrigger,
      expectedAction: trimmedAction,
      defaultOwner: editOwner.trim() ? editOwner.trim() : null,
    });
    setEditingId(null);
  }

  return (
    <div
      data-tour-target="vault-rules"
      className="flex flex-col bg-[#111216] lg:min-h-0 lg:overflow-hidden"
    >
      {/* Sticky Header */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3.5 lg:px-6">
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-foreground">
              Workspace rules &amp; SOPs
            </span>
            {visibleRules.length > 0 ? (
              <span className="rounded border border-border bg-white/[0.03] px-1.5 py-px font-mono text-[10px] tabular-nums text-muted-foreground">
                {activeCount} active · {pendingCount} review
              </span>
            ) : null}
          </div>
          <span className="text-[11px] text-muted-foreground">
            {docName
              ? `Inferred from ${docName} · Approve to activate`
              : "Select a document to extract operational rules"}
          </span>
        </div>

        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={disabled || !docId || isAnalyzing}
          onClick={onAnalyze}
          className="h-7 gap-1.5 px-2.5 text-[11px]"
        >
          {isAnalyzing ? (
            <>
              <Spinner className="size-3" />
              <span>Analyzing...</span>
            </>
          ) : (
            <>
              <ScanText className="size-3 text-primary" strokeWidth={1.7} />
              <span>Analyze SOPs</span>
            </>
          )}
        </Button>
      </div>

      {/* Scrollable Body */}
      <div className="no-scrollbar flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-5 lg:p-6">
        {analyzeError ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2.5 text-xs text-destructive"
          >
            <AlertTriangle className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.8} />
            <span>{analyzeError}</span>
          </div>
        ) : null}

        {conflictCount > 0 ? (
          <div className="flex items-start gap-2 rounded-lg border border-[#f5a623]/35 bg-[#f5a623]/10 px-3 py-2 text-[11px] text-[#f5a623]">
            <ShieldAlert className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.8} />
            <span>
              {conflictCount} {conflictCount === 1 ? "rule has" : "rules have"} a
              potential conflict with another workspace rule. Review before
              activating.
            </span>
          </div>
        ) : null}

        {!docId ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 py-12 text-center text-xs text-muted-foreground">
            <Sparkles className="size-5 text-muted-foreground/60" strokeWidth={1.5} />
            <span>Select a Brain Vault document to inspect inferred rules.</span>
          </div>
        ) : visibleRules.length === 0 ? (
          <div className="flex flex-col items-start gap-3 rounded-lg border border-dashed border-border bg-white/[0.015] p-4 text-xs text-muted-foreground">
            <div className="flex flex-col gap-1">
              <span className="font-medium text-foreground">
                No operational rules extracted yet
              </span>
              <span className="leading-relaxed">
                Analyze this document to extract owner routing, SOP triggers,
                SLA deadlines, response policies, and communication guardrails.
                Extracted rules start inactive until you approve them.
              </span>
            </div>
            <Button
              type="button"
              size="sm"
              disabled={disabled || isAnalyzing}
              onClick={onAnalyze}
              className="h-7 gap-1.5 px-3 text-[11px]"
            >
              {isAnalyzing ? (
                <>
                  <Spinner className="size-3" />
                  <span>Analyzing SOPs...</span>
                </>
              ) : (
                <>
                  <ScanText className="size-3" strokeWidth={1.7} />
                  <span>Analyze SOPs</span>
                </>
              )}
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {visibleRules.map((rule) => {
              const meta = VAULT_RULE_TYPE_META[rule.ruleType];
              const ruleConflicts = conflicts.get(rule.id) ?? [];
              const isHighlighted = highlightedRuleId === rule.id;
              const isEditing = editingId === rule.id;
              const isActiveApproved =
                rule.isActive && rule.reviewStatus === "approved";

              return (
                <article
                  key={rule.id}
                  onMouseEnter={() => onHighlightRule(rule.id)}
                  onMouseLeave={() => onHighlightRule(null)}
                  className={cn(
                    "flex flex-col gap-2.5 rounded-lg border p-3.5 transition-colors duration-150",
                    isHighlighted
                      ? "border-primary/50 bg-[#171625]"
                      : isActiveApproved
                        ? "border-[#4cc38a]/30 bg-white/[0.025]"
                        : "border-border bg-white/[0.018]"
                  )}
                >
                  {/* Top Badge Row + Active Toggle */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded border border-primary/35 bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] text-primary">
                        {meta.label}
                      </span>
                      {rule.appliesTo.map((target) => (
                        <span
                          key={target}
                          className="rounded border border-border bg-white/[0.03] px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground"
                        >
                          {target === "ghost_tasks"
                            ? "Ghost Tasks"
                            : "Email Drafts"}
                        </span>
                      ))}
                      {!rule.evidenceVerified ? (
                        <span
                          title="Quote was not found verbatim in the document — verify before activating."
                          className="rounded border border-[#f5a623]/40 bg-[#f5a623]/10 px-1.5 py-0.5 font-mono text-[9px] text-[#f5a623]"
                        >
                          Unverified quote
                        </span>
                      ) : null}
                      {rule.isStale ? (
                        <span
                          title="Source document changed since this rule was extracted."
                          className="inline-flex items-center gap-1 rounded border border-[#f5a623]/40 bg-[#f5a623]/10 px-1.5 py-0.5 font-mono text-[9px] text-[#f5a623]"
                        >
                          <Clock className="size-2.5" strokeWidth={1.8} />
                          <span>Needs review</span>
                        </span>
                      ) : null}
                      {rule.userEdited ? (
                        <span className="rounded border border-border px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground">
                          Edited
                        </span>
                      ) : null}
                    </div>

                    <button
                      type="button"
                      disabled={disabled}
                      aria-pressed={isActiveApproved}
                      onClick={() => onToggleActive(rule.id, !isActiveApproved)}
                      className={cn(
                        "inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-md border px-2 font-mono text-[10px] transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50",
                        isActiveApproved
                          ? "border-[#4cc38a]/45 bg-[#4cc38a]/12 text-[#4cc38a] hover:bg-[#4cc38a]/20"
                          : "border-border bg-white/[0.02] text-muted-foreground hover:border-primary/40 hover:text-foreground"
                      )}
                    >
                      <span
                        className={cn(
                          "size-1.5 rounded-full",
                          isActiveApproved ? "bg-[#4cc38a]" : "bg-muted-foreground/50"
                        )}
                      />
                      <span>
                        {isActiveApproved ? "Active" : "Pending approval"}
                      </span>
                    </button>
                  </div>

                  {/* Conflict Warning Banner */}
                  {ruleConflicts.length > 0 ? (
                    <div className="flex flex-col gap-1 rounded-md border border-[#f5a623]/35 bg-[#f5a623]/10 px-2.5 py-2 text-[11px] text-[#f5a623]">
                      {ruleConflicts.map((c) => (
                        <div
                          key={`${rule.id}-${c.conflictingRuleId}`}
                          className="flex items-start gap-1.5"
                        >
                          <AlertTriangle
                            className="mt-0.5 size-3 shrink-0"
                            strokeWidth={1.8}
                          />
                          <span>
                            {c.reason} (vs.{" "}
                            <span className="font-medium text-foreground/90">
                              {c.conflictingRuleTitle}
                            </span>
                            {c.conflictingDocName
                              ? ` in ${c.conflictingDocName}`
                              : ""}
                            )
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : null}

                  {/* Body or Inline Edit Form */}
                  {isEditing ? (
                    <div className="flex flex-col gap-2 rounded-md border border-border bg-[#0b0c0f] p-3">
                      <div className="flex flex-col gap-1">
                        <label className="font-mono text-[10px] text-muted-foreground">
                          Rule title
                        </label>
                        <Input
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="h-7 text-xs"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="font-mono text-[10px] text-muted-foreground">
                          When (trigger condition)
                        </label>
                        <Input
                          value={editTrigger}
                          onChange={(e) => setEditTrigger(e.target.value)}
                          className="h-7 text-xs"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="font-mono text-[10px] text-muted-foreground">
                          Then (expected action / policy)
                        </label>
                        <Input
                          value={editAction}
                          onChange={(e) => setEditAction(e.target.value)}
                          className="h-7 text-xs"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="font-mono text-[10px] text-muted-foreground">
                          Default owner / team (optional)
                        </label>
                        <Input
                          value={editOwner}
                          onChange={(e) => setEditOwner(e.target.value)}
                          placeholder="e.g. Finance team"
                          className="h-7 text-xs"
                        />
                      </div>
                      <div className="flex items-center justify-end gap-1.5 pt-1">
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => setEditingId(null)}
                          className="h-6.5 gap-1 px-2 text-[11px]"
                        >
                          <X className="size-3" />
                          <span>Cancel</span>
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => submitEdit(rule.id)}
                          className="h-6.5 gap-1 px-2.5 text-[11px]"
                        >
                          <Check className="size-3" />
                          <span>Save rule</span>
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <h3 className="text-xs font-medium leading-snug text-foreground">
                        {rule.title}
                      </h3>

                      <div className="flex flex-col gap-1 text-[11px] leading-relaxed text-muted-foreground">
                        <div>
                          <span className="font-mono text-[10px] text-foreground/70">
                            WHEN:{" "}
                          </span>
                          <span>{rule.triggerCondition}</span>
                        </div>
                        <div>
                          <span className="font-mono text-[10px] text-foreground/70">
                            THEN:{" "}
                          </span>
                          <span className="text-foreground/85">
                            {rule.expectedAction}
                          </span>
                        </div>
                        {rule.defaultOwner ? (
                          <div className="inline-flex items-center gap-1 pt-0.5 font-mono text-[10px] text-primary">
                            <UserCheck className="size-3" strokeWidth={1.7} />
                            <span>Owner: {rule.defaultOwner}</span>
                          </div>
                        ) : null}
                      </div>

                      {/* Verbatim Evidence Quote (clicks scroll/highlight center doc) */}
                      {rule.sourceSnippet ? (
                        <button
                          type="button"
                          onClick={() => onFocusSnippet(rule.id)}
                          title="Jump to source quote in document"
                          className="cursor-pointer rounded border border-border/80 bg-[#0b0c0f] px-2.5 py-1.5 text-left font-mono text-[10px] leading-relaxed text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground/90"
                        >
                          &ldquo;{rule.sourceSnippet}&rdquo;
                        </button>
                      ) : null}

                      {/* Actions Row */}
                      {!disabled ? (
                        <div className="flex items-center justify-between gap-2 border-t border-border/60 pt-2">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => beginEdit(rule)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-muted-foreground transition-colors hover:bg-white/[0.04] hover:text-foreground"
                            >
                              <Pencil className="size-3" strokeWidth={1.6} />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onDismiss(rule.id)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-muted-foreground transition-colors hover:bg-white/[0.04] hover:text-foreground"
                            >
                              <X className="size-3" strokeWidth={1.6} />
                              <span>Dismiss</span>
                            </button>
                          </div>

                          <button
                            type="button"
                            aria-label={`Delete rule ${rule.title}`}
                            title="Delete rule permanently"
                            onClick={() => onDelete(rule.id)}
                            className="inline-flex cursor-pointer items-center justify-center rounded p-1 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                          >
                            <Trash2 className="size-3" strokeWidth={1.6} />
                          </button>
                        </div>
                      ) : null}
                    </>
                  )}
                </article>
              );
            })}
          </div>
        )}

        {/* Dismissed Rules Drawer */}
        {dismissedRules.length > 0 ? (
          <div className="flex flex-col gap-2 border-t border-border/70 pt-3">
            <button
              type="button"
              onClick={() => setShowDismissed((prev) => !prev)}
              className="flex cursor-pointer items-center justify-between text-left font-mono text-[10px] text-muted-foreground hover:text-foreground"
            >
              <span>Dismissed rules ({dismissedRules.length})</span>
              <span>{showDismissed ? "Hide" : "Show"}</span>
            </button>

            {showDismissed ? (
              <div className="flex flex-col gap-1.5">
                {dismissedRules.map((rule) => (
                  <div
                    key={rule.id}
                    className="flex items-center justify-between gap-2 rounded-md border border-border/60 bg-white/[0.01] px-2.5 py-2 text-[11px] text-muted-foreground"
                  >
                    <span className="truncate line-through">{rule.title}</span>
                    {!disabled ? (
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onRestore(rule.id)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded border border-border px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground hover:text-foreground"
                        >
                          <RotateCcw className="size-2.5" />
                          <span>Restore</span>
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete dismissed rule ${rule.title}`}
                          onClick={() => onDelete(rule.id)}
                          className="inline-flex cursor-pointer items-center justify-center rounded p-1 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="size-3" />
                        </button>
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
