"use client";

import { useState } from "react";
import {
  AlertCircle,
  BookOpen,
  Check,
  Copy,
  Maximize2,
  RotateCw,
  Send,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export type ComposerTone = "professional" | "friendly" | "concise";

const TONE_OPTIONS: readonly { id: ComposerTone; label: string }[] = [
  { id: "professional", label: "Professional" },
  { id: "friendly", label: "Friendly" },
  { id: "concise", label: "Concise" },
];

interface DraftComposerProps {
  workspaceShortName: string;
  draftText: string;
  tone: ComposerTone;
  isReady: boolean;
  isGenerating: boolean;
  isLiveAi: boolean;
  errorMessage: string | null;
  vaultReferences: { id: string; name: string }[];
  onChangeDraft: (nextText: string) => void;
  onChangeTone: (nextTone: ComposerTone) => void;
  onRegenerate: (instruction: string, overrideTone?: ComposerTone) => void;
  onMarkReady: () => void;
  onOpenVaultDoc: (docId: string) => void;
  onCopySuccess?: () => void;
  silent?: boolean;
  disableExpand?: boolean;
}

export function DraftComposer({
  workspaceShortName,
  draftText,
  tone,
  isReady,
  isGenerating,
  isLiveAi,
  errorMessage,
  vaultReferences,
  onChangeDraft,
  onChangeTone,
  onRegenerate,
  onMarkReady,
  onOpenVaultDoc,
  onCopySuccess,
  silent = false,
  disableExpand = false,
}: DraftComposerProps) {
  const [instruction, setInstruction] = useState("");
  const [expandedOpen, setExpandedOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const trimmed = draftText.trim();
    if (!trimmed) {
      if (!silent) toast.info("Draft is empty");
      return;
    }
    try {
      await navigator.clipboard.writeText(trimmed);
      setCopied(true);
      onCopySuccess?.();
      if (!silent) toast.success("Draft copied to clipboard");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      if (!silent) toast.error("Could not access clipboard");
    }
  }

  function handleRunRegenerate(overrideTone?: ComposerTone) {
    onRegenerate(instruction.trim(), overrideTone);
  }

  return (
    <>
      <div className="flex shrink-0 flex-col gap-2 border-t border-border bg-[#111216] px-4 py-2.5 lg:min-h-[224px] lg:basis-1/3 lg:px-5 lg:py-3">
        {/* Header Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-foreground">
              Voice-matched draft
            </span>
            {!isLiveAi && !silent ? (
              <span
                title="Gemini API is not configured in this environment. Regenerating uses deterministic preview templates."
                className="rounded border border-border bg-white/[0.02] px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground"
              >
                Preview template mode
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <span
              className={cn(
                "font-mono text-[10px]",
                isReady ? "text-[#4cc38a]" : "text-muted-foreground"
              )}
            >
              {isGenerating
                ? "Regenerating..."
                : isReady
                  ? "Marked ready"
                  : `${TONE_OPTIONS.find((t) => t.id === tone)?.label} tone`}
            </span>
            <button
              type="button"
              onClick={() => {
                if (!disableExpand) setExpandedOpen(true);
              }}
              aria-label="Expand draft editor"
              title="Expand full editor"
              className="inline-flex size-6 cursor-pointer items-center justify-center rounded border border-border bg-white/[0.02] text-muted-foreground transition-colors duration-150 hover:border-white/20 hover:text-foreground"
            >
              <Maximize2 className="size-3" strokeWidth={1.6} />
            </button>
          </div>
        </div>

        {/* Compact Tone Selector + Regenerate */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            role="group"
            aria-label="Draft tone"
            className="inline-flex h-7 items-center rounded-md border border-border bg-[#0b0c0f] p-0.5"
          >
            {TONE_OPTIONS.map((opt) => {
              const active = tone === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isGenerating}
                  onClick={() => {
                    onChangeTone(opt.id);
                    handleRunRegenerate(opt.id);
                  }}
                  className={cn(
                    "inline-flex h-full cursor-pointer items-center rounded px-2 text-[11px] leading-none transition-colors duration-150",
                    active
                      ? "bg-white/[0.09] font-medium text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isGenerating}
            onClick={() => handleRunRegenerate()}
            className="h-7 shrink-0 gap-1 px-2.5 text-[11px]"
          >
            {isGenerating ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <RotateCw className="size-3" strokeWidth={1.6} />
            )}
            <span>Regenerate</span>
          </Button>
        </div>

        {/* Error State (preserves user's draft text for retry) */}
        {errorMessage ? (
          <div
            role="alert"
            className="flex items-center justify-between gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-2.5 py-1.5 text-[11px] text-destructive"
          >
            <span className="flex items-center gap-1.5">
              <AlertCircle className="size-3.5 shrink-0" />
              <span>{errorMessage}</span>
            </span>
            <button
              type="button"
              onClick={() => handleRunRegenerate()}
              className="shrink-0 cursor-pointer font-mono text-[10px] underline underline-offset-2"
            >
              Retry
            </button>
          </div>
        ) : null}

        {/* Compact Draft Editor Surface */}
        <div className="flex min-h-0 flex-1 flex-col gap-1.5 rounded-lg border border-border bg-[#0b0c0f] p-2.5 focus-within:border-white/20">
          <textarea
            id="app-draft-composer"
            aria-label="Voice-matched draft reply"
            rows={2}
            value={draftText}
            onChange={(e) => onChangeDraft(e.target.value)}
            placeholder="Write or refine your reply..."
            className="no-scrollbar min-h-[32px] w-full flex-1 resize-none overflow-y-auto bg-transparent text-xs leading-relaxed text-foreground/90 placeholder:text-muted-foreground focus:outline-none"
          />

          {/* Brain Vault References */}
          <div className="flex shrink-0 flex-wrap items-center gap-1.5 border-t border-border/70 pt-1.5 text-[10px]">
            <span className="font-mono text-muted-foreground">
              Vault refs:
            </span>
            {vaultReferences.length === 0 ? (
              <span className="text-muted-foreground/80">
                Brain Vault empty · add a doc for grounded drafts
              </span>
            ) : (
              vaultReferences.map((ref) => (
                <button
                  key={ref.id}
                  type="button"
                  onClick={() => onOpenVaultDoc(ref.id)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded border border-border bg-white/[0.02] px-1.5 py-0.5 font-mono text-[10px] text-foreground/85 transition-colors duration-150 hover:border-primary/40 hover:text-foreground"
                >
                  <BookOpen className="size-2.5 text-primary" strokeWidth={1.6} />
                  <span className="max-w-[140px] truncate">{ref.name}</span>
                </button>
              ))
            )}
          </div>

          {/* Action Bar (Honest Send State + Copy + Mark Ready) */}
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                type="button"
                size="sm"
                onClick={() => void handleCopy()}
                className="cta-bone h-7 gap-1.5 px-3 text-xs font-medium"
              >
                {copied ? (
                  <Check className="size-3" strokeWidth={2} />
                ) : (
                  <Copy className="size-3" strokeWidth={1.6} />
                )}
                <span>{copied ? "Copied" : "Copy draft"}</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onMarkReady}
                className={cn(
                  "h-7 gap-1 px-2.5 text-xs",
                  isReady &&
                    "border-[#4cc38a]/40 bg-[#4cc38a]/12 text-[#4cc38a] hover:bg-[#4cc38a]/15"
                )}
              >
                <Check className="size-3" strokeWidth={2} />
                <span>{isReady ? "Ready" : "Mark ready"}</span>
              </Button>
            </div>

            <button
              type="button"
              disabled
              title="Email integration is not connected yet. Copy the draft to send from your mail client."
              className="inline-flex h-7 cursor-not-allowed items-center gap-1.5 rounded-md border border-border/70 bg-white/[0.015] px-2.5 text-[11px] text-muted-foreground/65"
            >
              <Send className="size-3" strokeWidth={1.6} />
              <span>Send via Gmail (Not connected)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Expanded Full-Height Draft Editor Dialog (accessible focus trapping) */}
      <Dialog open={expandedOpen} onOpenChange={setExpandedOpen}>
        <DialogContent className="border-border bg-[#0b0c0f] text-foreground sm:max-w-[680px]">
          <DialogHeader>
            <div className="flex items-center justify-between gap-2 pr-6">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-primary">
                <Sparkles className="size-3.5" strokeWidth={1.6} />
                <span>Draft editor · {workspaceShortName}</span>
              </span>
              <span className="font-mono text-[10px] text-muted-foreground">
                {draftText.length} chars
              </span>
            </div>
            <DialogTitle className="text-base font-medium">
              Edit voice-matched reply
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Your manual edits, thread context, and Brain Vault references are
              preserved when you adjust tone or regenerate.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex h-8 items-center rounded-md border border-border bg-[#090a0d] p-0.5">
                {TONE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isGenerating}
                    onClick={() => {
                      onChangeTone(opt.id);
                      handleRunRegenerate(opt.id);
                    }}
                    className={cn(
                      "inline-flex h-full cursor-pointer items-center rounded px-2.5 text-xs leading-none transition-colors duration-150",
                      tone === opt.id
                        ? "bg-white/[0.09] font-medium text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isGenerating}
                onClick={() => handleRunRegenerate()}
                className="h-8 gap-1.5 text-xs"
              >
                {isGenerating ? (
                  <Spinner data-icon="inline-start" />
                ) : (
                  <RotateCw className="size-3" />
                )}
                <span>Regenerate</span>
              </Button>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="expanded-draft-instruction"
                className="text-xs font-medium text-foreground/90"
              >
                Instruction
              </label>
              <Textarea
                id="expanded-draft-instruction"
                value={instruction}
                disabled={isGenerating}
                onChange={(e) => setInstruction(e.target.value)}
                rows={2}
                placeholder="Tell Omnex how to adjust the draft (e.g. shorter, emphasize 14-day pilot, ask for Friday confirmation)..."
                className="min-h-[68px] resize-none text-xs leading-relaxed"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="expanded-draft-body"
                className="text-xs font-medium text-foreground/90"
              >
                Draft
              </label>
              <Textarea
                id="expanded-draft-body"
                value={draftText}
                onChange={(e) => onChangeDraft(e.target.value)}
                rows={10}
                aria-label="Expanded draft reply editor"
                className="min-h-[220px] resize-y text-sm leading-relaxed"
              />
            </div>
          </div>

          <DialogFooter className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[10px] text-muted-foreground">
              Human approval required · Gmail send not yet connected
            </span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setExpandedOpen(false)}
              >
                Close
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onMarkReady}
              >
                {isReady ? "Marked ready" : "Mark ready"}
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => void handleCopy()}
                className="cta-bone gap-1.5 font-medium"
              >
                <Copy className="size-3.5" />
                <span>{copied ? "Copied" : "Copy draft"}</span>
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
