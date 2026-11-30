"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import {
  DeadlineWheelPicker,
  formatDeadlineWheelValue,
  type DeadlineWheelValue,
} from "@/components/workspace/deadline-wheel-picker";
import { cn } from "@/lib/utils";

export function AddVaultDocDialog({
  open,
  onOpenChange,
  workspaceName,
  editingDoc = null,
  onAddDoc,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspaceName: string;
  editingDoc?: { id: string; title: string; content: string } | null;
  onAddDoc: (payload: {
    id?: string;
    title: string;
    content: string;
  }) => Promise<void>;
}) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const isEditing = Boolean(editingDoc);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setTitle(editingDoc?.title ?? "");
      setContent(editingDoc?.content ?? "");
    });
    return () => {
      cancelled = true;
    };
  }, [open, editingDoc]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !content.trim() || saving) return;
    setSaving(true);
    try {
      await onAddDoc({
        id: editingDoc?.id,
        title: title.trim(),
        content: content.trim(),
      });
      setTitle("");
      setContent("");
      onOpenChange(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-border bg-[#0b0c0f] text-foreground sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle className="text-base font-medium">
            {isEditing
              ? "Edit Brain Vault document"
              : "Add Brain Vault document"}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {isEditing
              ? `Updates this document in ${workspaceName} and re-analyzes SOPs (preserving edited & approved rules).`
              : `Saved strictly inside ${workspaceName} to ground replies and task detection.`}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="vault-doc-title" className="text-xs">
                Document title
              </FieldLabel>
              <Input
                id="vault-doc-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Pricing_2026.md"
                required
                className="h-9 text-xs"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="vault-doc-content" className="text-xs">
                Content
              </FieldLabel>
              <Textarea
                id="vault-doc-content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Paste specs, pricing rules, or operating notes..."
                rows={6}
                required
                className="no-scrollbar h-[144px] max-h-[144px] resize-none overflow-y-auto text-xs leading-relaxed"
              />
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={saving || !title.trim() || !content.trim()}
              className="cta-bone font-medium"
            >
              {saving ? <Spinner data-icon="inline-start" /> : null}
              <span>{isEditing ? "Save & re-analyze" : "Save document"}</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function AddTodoTaskDialog({
  open,
  onOpenChange,
  workspaceName,
  onAddTask,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspaceName: string;
  onAddTask: (payload: {
    title: string;
    due: string;
    priority: "high" | "medium" | "low";
  }) => Promise<void>;
}) {
  const [title, setTitle] = useState("");
  const [hasDeadline, setHasDeadline] = useState(true);
  const [wheel, setWheel] = useState<DeadlineWheelValue>({
    hour: 15,
    day: 27,
    month: 9, // Oct
    year: 2026,
  });
  const [priority, setPriority] = useState<"high" | "medium" | "low">("medium");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || saving) return;
    setSaving(true);
    try {
      await onAddTask({
        title: title.trim(),
        due: hasDeadline ? formatDeadlineWheelValue(wheel) : "",
        priority,
      });
      setTitle("");
      setHasDeadline(true);
      setWheel({ hour: 15, day: 27, month: 9, year: 2026 });
      setPriority("medium");
      onOpenChange(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-border bg-[#0b0c0f] text-foreground sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle className="text-base font-medium">Add task</DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Create a manual To-do item scoped to {workspaceName}.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="todo-task-title" className="text-xs">
                Task title
              </FieldLabel>
              <Input
                id="todo-task-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Send revised security terms"
                required
                className="h-9 text-xs"
              />
            </Field>
            <Field>
              <div className="flex items-center justify-between gap-2">
                <FieldLabel className="text-xs">
                  Deadline{" "}
                  <span className="font-normal text-muted-foreground">
                    (optional)
                  </span>
                </FieldLabel>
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
                  <DeadlineWheelPicker value={wheel} onChange={setWheel} />
                  <span className="font-mono text-[10px] text-primary">
                    {formatDeadlineWheelValue(wheel)}
                  </span>
                </div>
              ) : (
                <div className="rounded-md border border-dashed border-border px-2.5 py-2 text-[11px] text-muted-foreground">
                  No deadline set
                </div>
              )}
            </Field>
            <Field>
              <FieldLabel className="text-xs">Priority</FieldLabel>
              <div className="flex items-center gap-1.5">
                {(["high", "medium", "low"] as const).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setPriority(level)}
                    className={cn(
                      "cursor-pointer rounded-md border px-2.5 py-1 font-mono text-[11px] capitalize transition-colors duration-150",
                      priority === level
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
          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={saving || !title.trim()}
              className="cta-bone font-medium"
            >
              {saving ? <Spinner data-icon="inline-start" /> : null}
              <span>Add task</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
