"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Lock, ScanText } from "lucide-react";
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
import { cn } from "@/lib/utils";
import {
  MAX_CAPTURE_CHARS,
  MIN_CAPTURE_CHARS,
  autoDetectContentType,
  type ManualCaptureContentType,
} from "@/lib/workspace-trust";

const CONTENT_TYPES: readonly {
  id: ManualCaptureContentType;
  label: string;
}[] = [
  { id: "email", label: "Email" },
  { id: "meeting_notes", label: "Meeting notes" },
  { id: "message", label: "Message" },
  { id: "other", label: "Other" },
];

export interface ManualCaptureSubmitPayload {
  existingSourceId?: string;
  contentType: ManualCaptureContentType;
  sourceTitle: string;
  rawText: string;
}

interface ManualCaptureDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspaceName: string;
  isLiveAi: boolean;
  isProcessing: boolean;
  errorMessage: string | null;
  /** When set, edits and re-analyzes an existing Manual Capture without creating a duplicate source */
  editingCapture?: {
    sourceId: string;
    contentType: ManualCaptureContentType;
    sourceTitle: string;
    rawText: string;
  } | null;
  onSubmitCapture: (payload: ManualCaptureSubmitPayload) => Promise<void>;
}

export function ManualCaptureDialog({
  open,
  onOpenChange,
  workspaceName,
  isLiveAi,
  isProcessing,
  errorMessage,
  editingCapture,
  onSubmitCapture,
}: ManualCaptureDialogProps) {
  const [selectedType, setSelectedType] =
    useState<ManualCaptureContentType | null>(null);
  const [sourceTitle, setSourceTitle] = useState("");
  const [rawText, setRawText] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    queueMicrotask(() => {
      if (editingCapture) {
        setSelectedType(editingCapture.contentType);
        setSourceTitle(editingCapture.sourceTitle);
        setRawText(editingCapture.rawText);
      } else {
        setSelectedType(null);
        setSourceTitle("");
        setRawText("");
      }
      setValidationError(null);
    });
  }, [open, editingCapture]);

  const charCount = rawText.length;
  const trimmedLength = rawText.trim().length;
  const isOverLimit = charCount > MAX_CAPTURE_CHARS;
  const detectedType =
    trimmedLength >= MIN_CAPTURE_CHARS
      ? autoDetectContentType(rawText)
      : "other";
  const resolvedType = selectedType ?? detectedType;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isProcessing) return;

    if (trimmedLength < MIN_CAPTURE_CHARS) {
      setValidationError(
        `Paste at least ${MIN_CAPTURE_CHARS} characters for Ghost Task Detection.`
      );
      return;
    }
    if (isOverLimit) {
      setValidationError(
        `Capture exceeds the ${MAX_CAPTURE_CHARS.toLocaleString()} character limit. Split long notes into separate captures.`
      );
      return;
    }

    setValidationError(null);
    await onSubmitCapture({
      existingSourceId: editingCapture?.sourceId,
      contentType: resolvedType,
      sourceTitle: sourceTitle.trim(),
      rawText: rawText.trim(),
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (isProcessing) return;
        onOpenChange(next);
      }}
    >
      <DialogContent className="border-border bg-[#0b0c0f] text-foreground sm:max-w-[580px]">
        <DialogHeader>
          <div className="flex items-center justify-between gap-2 pr-6">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-primary">
              <ScanText className="size-3.5" strokeWidth={1.6} />
              <span>
                {editingCapture ? "Edit & re-analyze capture" : "Manual Capture"}
              </span>
            </span>
            <span className="rounded border border-border bg-white/[0.02] px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
              {workspaceName} only
            </span>
          </div>
          <DialogTitle className="pt-1 text-base font-medium tracking-[-0.015em]">
            What should Omnex look for?
          </DialogTitle>
          <DialogDescription className="text-xs leading-relaxed text-muted-foreground">
            Paste an email, meeting notes, message, or any text containing
            commitments. Omnex extracts Ghost Tasks for your review before
            adding anything to To-do.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <FieldGroup>
            {/* Optional Content Type (auto-detected if left unselected) */}
            <Field>
              <div className="flex items-center justify-between gap-2">
                <FieldLabel className="text-xs">
                  Content type{" "}
                  <span className="font-normal text-muted-foreground">
                    (optional)
                  </span>
                </FieldLabel>
                {selectedType === null && trimmedLength >= MIN_CAPTURE_CHARS ? (
                  <span className="font-mono text-[10px] text-muted-foreground">
                    Auto-detected:{" "}
                    {CONTENT_TYPES.find((c) => c.id === detectedType)?.label}
                  </span>
                ) : null}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {CONTENT_TYPES.map((item) => {
                  const isActive =
                    selectedType === item.id ||
                    (selectedType === null &&
                      trimmedLength >= MIN_CAPTURE_CHARS &&
                      detectedType === item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={isProcessing}
                      onClick={() =>
                        setSelectedType((prev) =>
                          prev === item.id ? null : item.id
                        )
                      }
                      className={cn(
                        "cursor-pointer rounded-md border px-2.5 py-1 text-xs transition-colors duration-150",
                        isActive
                          ? "border-primary/45 bg-primary/14 font-medium text-foreground"
                          : "border-border bg-white/[0.02] text-muted-foreground hover:border-white/20 hover:text-foreground"
                      )}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </Field>

            {/* Optional Source Title */}
            <Field>
              <FieldLabel htmlFor="manual-capture-title" className="text-xs">
                Source title{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </FieldLabel>
              <Input
                id="manual-capture-title"
                value={sourceTitle}
                disabled={isProcessing}
                onChange={(e) => setSourceTitle(e.target.value)}
                placeholder="e.g. Client kickoff notes · Q4 pricing email"
                maxLength={160}
                className="h-9 text-xs"
              />
            </Field>

            {/* Multiline Capture Body */}
            <Field data-invalid={Boolean(validationError) || isOverLimit}>
              <FieldLabel htmlFor="manual-capture-body" className="text-xs">
                Paste your content
              </FieldLabel>
              <Textarea
                id="manual-capture-body"
                value={rawText}
                disabled={isProcessing}
                aria-invalid={Boolean(validationError) || isOverLimit}
                onChange={(e) => {
                  setRawText(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder="Hi Alex, please send the revised proposal by Friday 3 PM. Also, let's schedule a follow-up with the client next Monday."
                rows={7}
                className="no-scrollbar h-[168px] max-h-[168px] resize-none overflow-y-auto text-xs leading-relaxed"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px]">
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <Lock className="size-3 text-[#4cc38a]" strokeWidth={1.6} />
                  <span>Only processed in this workspace</span>
                </span>
                <span
                  className={cn(
                    "font-mono text-[10px] tabular-nums",
                    isOverLimit ? "text-destructive" : "text-muted-foreground"
                  )}
                >
                  {charCount.toLocaleString()} /{" "}
                  {MAX_CAPTURE_CHARS.toLocaleString()} characters
                </span>
              </div>
            </Field>
          </FieldGroup>

          {validationError ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
              <span>{validationError}</span>
            </div>
          ) : null}

          {errorMessage ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
              <span>{errorMessage} Your text has been preserved to retry.</span>
            </div>
          ) : null}

          <DialogFooter className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="font-mono text-[10px] text-muted-foreground">
              {isLiveAi
                ? "Live AI extraction · Review required"
                : "Preview analyzer (deterministic) · Review required"}
            </span>
            <div className="flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={isProcessing}
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isProcessing || trimmedLength === 0 || isOverLimit}
                className="cta-bone gap-1.5 px-4 font-medium"
              >
                {isProcessing ? (
                  <Spinner data-icon="inline-start" />
                ) : (
                  <ScanText data-icon="inline-start" />
                )}
                <span>
                  {isProcessing
                    ? "Analyzing..."
                    : editingCapture
                      ? "Re-analyze Ghost Tasks"
                      : "Detect Ghost Tasks"}
                </span>
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
