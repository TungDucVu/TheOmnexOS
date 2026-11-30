"use client";

import { useState } from "react";
import {
  Check,
  Clock,
  Copy,
  FileText,
  Pencil,
  RotateCcw,
  User,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  DeadlineWheelPicker,
  formatDeadlineWheelValue,
  parseInitialDeadlineWheel,
  type DeadlineWheelValue,
} from "@/components/workspace/deadline-wheel-picker";
import { resolveRelativeDeadline } from "@/lib/date-resolver";
import { cn } from "@/lib/utils";
import {
  CONFIDENCE_META,
  DEADLINE_CERTAINTY_META,
  DISMISS_REASON_LABELS,
  ITEM_TYPE_META,
  type DeadlineCertainty,
  type DismissReason,
  type ManagedGhostTask,
} from "@/lib/workspace-trust";

interface GhostTaskCardProps {
  task: ManagedGhostTask;
  isLinked: boolean;
  duplicateTask: ManagedGhostTask | null;
  onHighlight: (taskId: string | null) => void;
  onReviewEvidence: (taskId: string) => void;
  onAccept: (taskId: string) => void;
  onUnaccept: (taskId: string) => void;
  onSaveEdit: (
    taskId: string,
    patch: {
      title: string;
      due: string | null;
      deadlineCertainty: DeadlineCertainty;
      priority: "high" | "medium" | "low";
    },
    acceptAfterSave: boolean
  ) => void;
  onDismiss: (taskId: string, reason: DismissReason) => void;
  onRestore: (taskId: string) => void;
  onViewDuplicateInTodo: () => void;
  disableEdit?: boolean;
}

function SourceProvenanceIcon({
  channelLabel,
  className,
}: {
  channelLabel: string;
  className?: string;
}) {
  const lower = channelLabel.toLowerCase();
  if (lower.includes("email") || lower.includes("gmail")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
        <path
          fill="#4285F4"
          d="M2 6.8V18a2 2 0 0 0 2 2h2.2v-8.4L2 8.4V6.8Z"
        />
        <path
          fill="#34A853"
          d="M17.8 11.6V20H20a2 2 0 0 0 2-2V6.8l-4.2 3.2v1.6Z"
        />
        <path
          fill="#FBBC05"
          d="M17.8 4.4V11.6L22 8.4V6.3a2.3 2.3 0 0 0-3.7-1.8l-.5-.1Z"
        />
        <path
          fill="#EA4335"
          d="M6.2 11.6V4.4L12 8.8l5.8-4.4v7.2L12 16l-5.8-4.4Z"
        />
        <path
          fill="#C5221F"
          d="M2 6.3v2.1l4.2 3.2V4.4l-.5.1A2.3 2.3 0 0 0 2 6.3Z"
        />
      </svg>
    );
  }
  if (lower.includes("slack")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
        <path
          fill="#E01E5A"
          d="M5.5 14.8a2.1 2.1 0 1 1-2.1-2.1h2.1v2.1Zm1.1 0a2.1 2.1 0 1 1 4.2 0v5.3a2.1 2.1 0 1 1-4.2 0v-5.3Z"
        />
        <path
          fill="#36C5F0"
          d="M8.7 5.5a2.1 2.1 0 1 1 2.1-2.1v2.1H8.7Zm0 1.1a2.1 2.1 0 1 1 0 4.2H3.4a2.1 2.1 0 1 1 0-4.2h5.3Z"
        />
        <path
          fill="#2EB67D"
          d="M18.5 8.7a2.1 2.1 0 1 1 2.1 2.1h-2.1V8.7Zm-1.1 0a2.1 2.1 0 1 1-4.2 0V3.4a2.1 2.1 0 1 1 4.2 0v5.3Z"
        />
        <path
          fill="#ECB22E"
          d="M15.3 18.5a2.1 2.1 0 1 1-2.1 2.1v-2.1h2.1Zm0-1.1a2.1 2.1 0 1 1 0-4.2h5.3a2.1 2.1 0 1 1 0 4.2h-5.3Z"
        />
      </svg>
    );
  }
  return <FileText className={cn("text-primary", className)} strokeWidth={1.6} />;
}

export function GhostTaskCard({
  task,
  isLinked,
  duplicateTask,
  onHighlight,
  onReviewEvidence,
  onAccept,
  onUnaccept,
  onSaveEdit,
  onDismiss,
  onRestore,
  onViewDuplicateInTodo,
  disableEdit = false,
}: GhostTaskCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [dismissOpen, setDismissOpen] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [hasDeadline, setHasDeadline] = useState(Boolean(task.due));
  const [editWheel, setEditWheel] = useState<DeadlineWheelValue>(() =>
    parseInitialDeadlineWheel(
      task.normalizedDueIso ?? task.due ?? task.calendar.exactTime
    )
  );
  const [editPriority, setEditPriority] = useState<"high" | "medium" | "low">(
    task.priority
  );

  const confidenceInfo = CONFIDENCE_META[task.taskConfidence];
  const deadlineInfo = DEADLINE_CERTAINTY_META[task.deadlineCertainty];
  const isAccepted = task.status === "accepted";
  const isDismissed = task.status === "dismissed";

  // Ensure relative strings (including previously saved tasks) display their resolved local date
  const resolvedDisplayDue = (() => {
    if (!task.due) return null;
    if (task.deadlineCertainty === "event_based") return task.due;
    const tz =
      typeof Intl !== "undefined"
        ? Intl.DateTimeFormat().resolvedOptions().timeZone
        : "UTC";
    const resolved = resolveRelativeDeadline(
      task.normalizedDueIso ?? task.due,
      new Date().toISOString(),
      tz
    );
    return resolved ? resolved.displayLabel : task.due;
  })();

  function openEditMode() {
    if (disableEdit) return;
    setEditTitle(task.title);
    setHasDeadline(Boolean(task.due));
    setEditWheel(
      parseInitialDeadlineWheel(
        task.normalizedDueIso ?? task.due ?? task.calendar.exactTime
      )
    );
    setEditPriority(task.priority);
    setDismissOpen(false);
    setIsEditing(true);
  }

  function handleSave(acceptAfterSave: boolean) {
    const trimmedTitle = editTitle.trim();
    if (!trimmedTitle) return;
    const formattedDue = hasDeadline
      ? formatDeadlineWheelValue(editWheel)
      : null;

    onSaveEdit(
      task.id,
      {
        title: trimmedTitle,
        due: formattedDue,
        deadlineCertainty: hasDeadline ? "explicit_datetime" : "none",
        priority: editPriority,
      },
      acceptAfterSave
    );
    setIsEditing(false);
  }

  return (
    <div
      onMouseEnter={() => onHighlight(task.id)}
      onMouseLeave={() => onHighlight(null)}
      className={cn(
        "flex flex-col gap-2 rounded-lg border p-2.5 transition-[border-color,background-color] duration-150",
        isDismissed
          ? "border-border/60 bg-white/[0.01] opacity-75"
          : isLinked
            ? "border-primary/50 bg-primary/[0.06]"
            : "border-border bg-[#0b0c0f] hover:border-white/[0.14]"
      )}
    >
      {/* Top Row: Title + Separated Task Confidence Badge */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-start gap-2">
          <span
            aria-hidden="true"
            className={cn(
              "mt-1.5 size-1.5 shrink-0 rounded-full",
              isAccepted
                ? "bg-[#4cc38a]"
                : isDismissed
                  ? "bg-muted-foreground/40"
                  : task.priority === "high"
                    ? "bg-primary"
                    : "bg-muted-foreground/60"
            )}
          />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span
              className={cn(
                "text-[13px] leading-snug font-medium",
                isDismissed
                  ? "text-muted-foreground line-through"
                  : "text-foreground"
              )}
            >
              {task.title}
            </span>
            <span className="inline-flex min-w-0 items-center gap-1.5 font-mono text-[10px] text-muted-foreground">
              <SourceProvenanceIcon
                channelLabel={task.provenance.sourceChannelLabel}
                className="size-3 shrink-0"
              />
              <span className="truncate">{task.provenance.sourceTitle}</span>
            </span>
          </div>
        </div>

        {/* Task Confidence (explicitly distinct from Deadline Certainty) */}
        <span
          title={`${confidenceInfo.label}: ${task.confidenceReason}`}
          className={cn(
            "shrink-0 rounded border px-1.5 py-0.5 font-mono text-[10px]",
            task.taskConfidence === "high"
              ? "border-[#4cc38a]/30 bg-[#4cc38a]/10 text-[#4cc38a]"
              : task.taskConfidence === "medium"
                ? "border-primary/30 bg-primary/10 text-primary"
                : "border-[#e5a93c]/35 bg-[#e5a93c]/10 text-[#e5a93c]"
          )}
        >
          {confidenceInfo.label}
        </span>
      </div>

      {/* Metadata Strip: Item Type + Deadline Certainty + Optional Owner + Edited Tag */}
      <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
        {task.itemType && task.itemType !== "task" ? (
          <span
            title={ITEM_TYPE_META[task.itemType].description}
            className="rounded border border-primary/25 bg-primary/8 px-1.5 py-0.5 text-primary"
          >
            {ITEM_TYPE_META[task.itemType].label}
          </span>
        ) : null}

        <span
          title={
            task.rawDeadlineText && task.rawDeadlineText !== task.due
              ? `Original wording: "${task.rawDeadlineText}"`
              : deadlineInfo.label
          }
          className={cn(
            "inline-flex items-center gap-1 rounded border px-1.5 py-0.5",
            task.deadlineCertainty === "explicit_datetime"
              ? "border-border bg-white/[0.03] text-foreground/85"
              : task.deadlineCertainty !== "none"
                ? "border-[#e5a93c]/30 bg-[#e5a93c]/8 text-[#e5a93c]"
                : "border-border/70 bg-transparent text-muted-foreground"
          )}
        >
          <Clock className="size-2.5 shrink-0" strokeWidth={1.6} />
          <span>{resolvedDisplayDue ?? "No deadline stated"}</span>
          {deadlineInfo.needsConfirmation ? (
            <span className="text-[#e5a93c]/90">· Confirm</span>
          ) : null}
        </span>

        {task.owner ? (
          <span className="inline-flex items-center gap-1 rounded border border-border bg-white/[0.02] px-1.5 py-0.5 text-muted-foreground">
            <User className="size-2.5 shrink-0" strokeWidth={1.6} />
            <span>{task.owner}</span>
          </span>
        ) : null}

        {task.triggeredByRuleTitle ? (
          <span
            title={
              task.triggeredByDocName
                ? `${task.taskOrigin === "sop_inferred" ? "SOP-inferred" : "Rule-routed"} via Brain Vault (${task.triggeredByDocName}): ${task.triggeredByRuleTitle}`
                : `Brain Vault rule: ${task.triggeredByRuleTitle}`
            }
            className="inline-flex max-w-[220px] items-center gap-1 truncate rounded border border-primary/35 bg-primary/12 px-1.5 py-0.5 text-primary"
          >
            <span className="truncate">
              {task.taskOrigin === "sop_inferred" ? "SOP · " : "Rule · "}
              {task.triggeredByRuleTitle}
            </span>
          </span>
        ) : null}

        {task.evidenceVerified === false ? (
          <span
            title="Quoted snippet could not be verified verbatim against the source text."
            className="rounded border border-[#e5a93c]/35 bg-[#e5a93c]/10 px-1.5 py-0.5 text-[#e5a93c]"
          >
            Unverified quote
          </span>
        ) : null}

        {task.userEdited ? (
          <span className="rounded border border-border px-1.5 py-0.5 text-muted-foreground">
            Edited
          </span>
        ) : null}
      </div>

      {/* Conditional Trigger Strip */}
      {task.isConditional && task.conditionTrigger ? (
        <div className="rounded-md border border-primary/25 bg-primary/[0.04] px-2 py-1 font-mono text-[10px] leading-snug text-muted-foreground">
          <span className="text-primary">Condition:</span>{" "}
          <span className="text-foreground/85">{task.conditionTrigger}</span>
        </div>
      ) : null}

      {/* Duplicate Detection Warning */}
      {!isAccepted && !isDismissed && duplicateTask ? (
        <div className="flex items-center justify-between gap-2 rounded-md border border-[#e5a93c]/30 bg-[#e5a93c]/8 px-2.5 py-1.5 text-[11px] text-[#e5a93c]">
          <span className="flex min-w-0 items-center gap-1.5">
            <Copy className="size-3 shrink-0" strokeWidth={1.6} />
            <span className="truncate">
              Possible duplicate: &ldquo;{duplicateTask.title}&rdquo;
            </span>
          </span>
          <button
            type="button"
            onClick={onViewDuplicateInTodo}
            className="shrink-0 cursor-pointer font-mono text-[10px] underline underline-offset-2 hover:text-foreground"
          >
            View
          </button>
        </div>
      ) : null}

      {/* Compact Evidence Quote */}
      {task.sourcePhrase ? (
        <button
          type="button"
          onClick={() => onReviewEvidence(task.id)}
          className="cursor-pointer rounded-md border border-border/80 bg-white/[0.02] px-2 py-1.5 text-left transition-colors duration-150 hover:border-primary/40"
        >
          <p className="border-l-2 border-primary/45 pl-2 text-[11px] leading-snug text-foreground/85">
            &ldquo;{task.sourcePhrase}&rdquo;
          </p>
        </button>
      ) : null}

      {/* Inline Edit Mode (Edit before Accept + Confirm Ambiguous Deadline) */}
      {isEditing ? (
        <div className="flex flex-col gap-3 rounded-md border border-white/[0.12] bg-[#090a0d] p-3">
          <FieldGroup>
            <Field>
              <FieldLabel
                htmlFor={`edit-title-${task.id}`}
                className="text-[11px]"
              >
                Task title
              </FieldLabel>
              <Input
                id={`edit-title-${task.id}`}
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="h-8 text-xs"
              />
            </Field>

            <Field>
              <div className="flex items-center justify-between gap-2">
                <FieldLabel className="text-[11px]">Deadline</FieldLabel>
                <button
                  type="button"
                  onClick={() => setHasDeadline((prev) => !prev)}
                  className="cursor-pointer font-mono text-[10px] text-muted-foreground transition-colors hover:text-foreground"
                >
                  {hasDeadline ? "Clear deadline" : "+ Set deadline"}
                </button>
              </div>
              {hasDeadline ? (
                <div className="flex flex-col gap-2">
                  <DeadlineWheelPicker
                    value={editWheel}
                    onChange={setEditWheel}
                  />
                  <span className="font-mono text-[10px] text-primary">
                    {formatDeadlineWheelValue(editWheel)}
                  </span>
                </div>
              ) : (
                <div className="rounded-md border border-dashed border-border px-2.5 py-2 text-[11px] text-muted-foreground">
                  No deadline set
                </div>
              )}
            </Field>

            <Field>
              <FieldLabel className="text-[11px]">Priority</FieldLabel>
              <div className="flex items-center gap-1.5">
                {(["high", "medium", "low"] as const).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setEditPriority(level)}
                    className={cn(
                      "cursor-pointer rounded border px-2 py-0.5 font-mono text-[10px] capitalize transition-colors duration-150",
                      editPriority === level
                        ? "border-primary/45 bg-primary/15 text-foreground"
                        : "border-border text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </Field>
          </FieldGroup>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsEditing(false)}
              className="h-7 px-2.5 text-xs"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleSave(false)}
              className="h-7 px-2.5 text-xs"
            >
              Save
            </Button>
            {!isAccepted ? (
              <Button
                type="button"
                size="sm"
                onClick={() => handleSave(true)}
                className="cta-bone h-7 px-3 text-xs font-medium"
              >
                Save &amp; Accept
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* Dismiss Reason Picker */}
      {dismissOpen && !isDismissed ? (
        <div className="flex flex-col gap-2 rounded-md border border-border bg-[#090a0d] p-2.5">
          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span>Dismiss reason (stored to prevent repeat detection)</span>
            <button
              type="button"
              onClick={() => setDismissOpen(false)}
              aria-label="Close dismiss reasons"
              className="cursor-pointer text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(DISMISS_REASON_LABELS) as DismissReason[]).map(
              (reason) => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => {
                    setDismissOpen(false);
                    onDismiss(task.id, reason);
                  }}
                  className="cursor-pointer rounded-md border border-border bg-white/[0.02] px-2.5 py-1 text-[11px] text-foreground/85 transition-colors duration-150 hover:border-white/25 hover:bg-white/[0.06]"
                >
                  {DISMISS_REASON_LABELS[reason]}
                </button>
              )
            )}
          </div>
        </div>
      ) : null}

      {/* Action Bar */}
      {!isEditing ? (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          {isDismissed ? (
            <div className="flex w-full items-center justify-between gap-2 text-[11px] text-muted-foreground">
              <span>
                Dismissed
                {task.dismissReason
                  ? ` · ${DISMISS_REASON_LABELS[task.dismissReason]}`
                  : ""}
              </span>
              <button
                type="button"
                onClick={() => onRestore(task.id)}
                className="inline-flex cursor-pointer items-center gap-1 rounded border border-border px-2 py-0.5 text-[11px] text-foreground hover:bg-white/[0.05]"
              >
                <RotateCcw className="size-3" strokeWidth={1.6} />
                <span>Restore</span>
              </button>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-1.5">
                {isAccepted ? (
                  <button
                    type="button"
                    onClick={() => onUnaccept(task.id)}
                    title="Click to remove from To-do"
                    className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border border-[#4cc38a]/35 bg-[#4cc38a]/12 px-2.5 text-xs font-medium text-[#4cc38a] transition-colors duration-150 hover:border-[#4cc38a]/55 hover:bg-[#4cc38a]/20"
                  >
                    <Check className="size-3" strokeWidth={2} />
                    <span>In To-do</span>
                  </button>
                ) : (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => onAccept(task.id)}
                    className="h-7 gap-1 px-2.5 text-xs font-medium"
                  >
                    <Check className="size-3" strokeWidth={2} />
                    <span>Accept</span>
                  </Button>
                )}

                {!isAccepted ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setDismissOpen((prev) => !prev)}
                    className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
                  >
                    Dismiss
                  </Button>
                ) : null}
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={openEditMode}
                  className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md px-2 text-[11px] text-muted-foreground transition-colors duration-150 hover:bg-white/[0.05] hover:text-foreground"
                >
                  <Pencil className="size-3" strokeWidth={1.6} />
                  <span>Edit</span>
                </button>
              </div>
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}
