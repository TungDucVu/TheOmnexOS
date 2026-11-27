"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CalendarPlus,
  Check,
  Clock,
  Copy,
  Eye,
  Pencil,
  RotateCcw,
  User,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  CONFIDENCE_META,
  DEADLINE_CERTAINTY_META,
  DISMISS_REASON_LABELS,
  type DeadlineCertainty,
  type DismissReason,
  type ManagedGhostTask,
} from "@/lib/workspace-trust";

interface GhostTaskCardProps {
  task: ManagedGhostTask;
  sourceTimeLabel: string;
  isLinked: boolean;
  duplicateTask: ManagedGhostTask | null;
  onHighlight: (taskId: string | null) => void;
  onReviewEvidence: (taskId: string) => void;
  onAccept: (taskId: string) => void;
  onAddToCalendar: (taskId: string) => void;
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
}

const QUICK_DEADLINE_SLOTS = [
  { label: "Tomorrow 2:00 PM", value: "Tomorrow, 2:00 PM" },
  { label: "Thu 3:00 PM", value: "Thu, 3:00 PM" },
  { label: "Fri 11:00 AM", value: "Fri, 11:00 AM" },
] as const;

export function GhostTaskCard({
  task,
  sourceTimeLabel,
  isLinked,
  duplicateTask,
  onHighlight,
  onReviewEvidence,
  onAccept,
  onAddToCalendar,
  onSaveEdit,
  onDismiss,
  onRestore,
  onViewDuplicateInTodo,
}: GhostTaskCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [dismissOpen, setDismissOpen] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDue, setEditDue] = useState(task.due ?? "");
  const [editCertainty, setEditCertainty] = useState<DeadlineCertainty>(
    task.deadlineCertainty
  );
  const [editPriority, setEditPriority] = useState<"high" | "medium" | "low">(
    task.priority
  );

  const confidenceInfo = CONFIDENCE_META[task.taskConfidence];
  const deadlineInfo = DEADLINE_CERTAINTY_META[task.deadlineCertainty];
  const isAccepted = task.status === "accepted";
  const isDismissed = task.status === "dismissed";
  const canAddToCalendar =
    isAccepted &&
    !task.addedToCalendar &&
    task.deadlineCertainty === "explicit_datetime";

  function openEditMode() {
    setEditTitle(task.title);
    setEditDue(task.due ?? "");
    setEditCertainty(task.deadlineCertainty);
    setEditPriority(task.priority);
    setDismissOpen(false);
    setIsEditing(true);
  }

  function handleSave(acceptAfterSave: boolean) {
    const trimmedTitle = editTitle.trim();
    if (!trimmedTitle) return;
    const trimmedDue = editDue.trim();
    const resolvedCertainty: DeadlineCertainty = !trimmedDue
      ? "none"
      : editCertainty === "none"
        ? "ambiguous"
        : editCertainty;

    onSaveEdit(
      task.id,
      {
        title: trimmedTitle,
        due: trimmedDue || null,
        deadlineCertainty: resolvedCertainty,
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
        "flex flex-col gap-3 rounded-lg border p-3.5 transition-[border-color,background-color] duration-150",
        isDismissed
          ? "border-border/60 bg-white/[0.01] opacity-75"
          : isLinked
            ? "border-primary/50 bg-primary/[0.06]"
            : "border-border bg-[#0b0c0f] hover:border-white/[0.14]"
      )}
    >
      {/* Top Row: Title + Separated Task Confidence Badge */}
      <div className="flex items-start justify-between gap-2.5">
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
          <div className="flex min-w-0 flex-1 flex-col gap-1">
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
            <span className="font-mono text-[10px] text-muted-foreground">
              From {task.provenance.sourceChannelLabel} ·{" "}
              {task.provenance.sourceSender} · {sourceTimeLabel}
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

      {/* Metadata Strip: Deadline Certainty + Optional Owner + Edited Tag */}
      <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded border px-1.5 py-0.5",
            task.deadlineCertainty === "explicit_datetime"
              ? "border-border bg-white/[0.03] text-foreground/85"
              : task.deadlineCertainty === "ambiguous" ||
                  task.deadlineCertainty === "date_only"
                ? "border-[#e5a93c]/30 bg-[#e5a93c]/8 text-[#e5a93c]"
                : "border-border/70 bg-transparent text-muted-foreground"
          )}
        >
          <Clock className="size-2.5 shrink-0" strokeWidth={1.6} />
          <span>{task.due ?? "No deadline stated"}</span>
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

        {task.userEdited ? (
          <span className="rounded border border-border px-1.5 py-0.5 text-muted-foreground">
            Edited
          </span>
        ) : null}

        {task.addedToCalendar ? (
          <span className="inline-flex items-center gap-1 rounded border border-[#4cc38a]/30 bg-[#4cc38a]/10 px-1.5 py-0.5 text-[#4cc38a]">
            <Check className="size-2.5" strokeWidth={2} />
            <span>On Calendar</span>
          </span>
        ) : null}
      </div>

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

      {/* Explainable Evidence Block */}
      {task.sourcePhrase ? (
        <div className="flex flex-col gap-1 rounded-md border border-border/80 bg-white/[0.02] px-2.5 py-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] text-muted-foreground">
              Why Omnex detected this
            </span>
            <span className="text-[10px] text-muted-foreground/80">
              {task.confidenceReason}
            </span>
          </div>
          <p className="border-l-2 border-primary/45 pl-2 text-[11px] leading-relaxed text-foreground/85">
            &ldquo;{task.sourcePhrase}&rdquo;
          </p>
        </div>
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
              <FieldLabel
                htmlFor={`edit-due-${task.id}`}
                className="text-[11px]"
              >
                Deadline (confirm exact time to allow Calendar)
              </FieldLabel>
              <Input
                id={`edit-due-${task.id}`}
                value={editDue}
                onChange={(e) => {
                  setEditDue(e.target.value);
                  if (
                    /\b(\d{1,2}(:\d{2})?\s?(am|pm)|noon|\d{1,2}:\d{2})\b/i.test(
                      e.target.value
                    )
                  ) {
                    setEditCertainty("explicit_datetime");
                  } else if (e.target.value.trim()) {
                    setEditCertainty("ambiguous");
                  } else {
                    setEditCertainty("none");
                  }
                }}
                placeholder="e.g. Thu, 3:00 PM"
                className="h-8 text-xs"
              />
              <div className="flex flex-wrap gap-1 pt-1">
                {QUICK_DEADLINE_SLOTS.map((slot) => (
                  <button
                    key={slot.label}
                    type="button"
                    onClick={() => {
                      setEditDue(slot.value);
                      setEditCertainty("explicit_datetime");
                    }}
                    className="cursor-pointer rounded border border-border bg-white/[0.02] px-2 py-0.5 font-mono text-[10px] text-muted-foreground transition-colors duration-150 hover:border-primary/40 hover:text-foreground"
                  >
                    {slot.label}
                  </button>
                ))}
              </div>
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
                  <span className="inline-flex h-7 items-center gap-1 rounded-md border border-[#4cc38a]/35 bg-[#4cc38a]/12 px-2.5 text-xs font-medium text-[#4cc38a]">
                    <Check className="size-3" strokeWidth={2} />
                    <span>In To-do</span>
                  </span>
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

                {canAddToCalendar ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onAddToCalendar(task.id)}
                    className="h-7 gap-1 px-2 text-[11px]"
                  >
                    <CalendarPlus className="size-3" strokeWidth={1.6} />
                    <span>Add to Calendar</span>
                  </Button>
                ) : isAccepted &&
                  !task.addedToCalendar &&
                  deadlineInfo.needsConfirmation ? (
                  <button
                    type="button"
                    onClick={openEditMode}
                    className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border border-[#e5a93c]/30 bg-[#e5a93c]/8 px-2 text-[11px] text-[#e5a93c] hover:bg-[#e5a93c]/15"
                  >
                    <AlertTriangle className="size-3" strokeWidth={1.6} />
                    <span>Confirm time for Calendar</span>
                  </button>
                ) : null}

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
                <button
                  type="button"
                  onClick={() => onReviewEvidence(task.id)}
                  className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md px-2 text-[11px] text-muted-foreground transition-colors duration-150 hover:bg-white/[0.05] hover:text-foreground"
                >
                  <Eye className="size-3" strokeWidth={1.6} />
                  <span>Review</span>
                </button>
              </div>
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}
