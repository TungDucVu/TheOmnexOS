"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, FileText, Globe, Upload, X } from "lucide-react";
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

type VaultAddTab = "file" | "url" | "paste";

const MAX_CLIENT_FILE_BYTES = 5 * 1024 * 1024;

function formatFileBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function AddVaultDocDialog({
  open,
  onOpenChange,
  workspaceName,
  editingDoc = null,
  onAddDoc,
  onIngestFile,
  onIngestUrl,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspaceName: string;
  editingDoc?: { id: string; title: string; content: string } | null;
  onAddDoc: (payload: {
    id?: string;
    title: string;
    content: string;
    autoAnalyze?: boolean;
  }) => Promise<string | null | void>;
  onIngestFile?: (payload: {
    file: File;
    title?: string;
    autoAnalyze: boolean;
  }) => Promise<string | null>;
  onIngestUrl?: (payload: {
    url: string;
    title?: string;
    autoAnalyze: boolean;
  }) => Promise<string | null>;
}) {
  const [tab, setTab] = useState<VaultAddTab>("file");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [importUrl, setImportUrl] = useState("");
  const [autoAnalyze, setAutoAnalyze] = useState(true);
  const [isDragOver, setIsDragOver] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const isEditing = Boolean(editingDoc);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setErrorMsg(null);
      setIsDragOver(false);
      if (editingDoc) {
        setTab("paste");
        setTitle(editingDoc.title);
        setContent(editingDoc.content);
        setSelectedFile(null);
        setImportUrl("");
      } else {
        setTab(onIngestFile ? "file" : "paste");
        setTitle("");
        setContent("");
        setSelectedFile(null);
        setImportUrl("");
        setAutoAnalyze(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [open, editingDoc, onIngestFile]);

  function handlePickedFile(file: File | null) {
    setErrorMsg(null);
    if (!file) {
      setSelectedFile(null);
      return;
    }
    if (file.size > MAX_CLIENT_FILE_BYTES) {
      setErrorMsg("File exceeds the 5 MB upload limit.");
      return;
    }
    setSelectedFile(file);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    setErrorMsg(null);

    if (!isEditing && tab === "file") {
      if (!selectedFile || !onIngestFile) return;
      setSaving(true);
      try {
        const err = await onIngestFile({
          file: selectedFile,
          title: title.trim() || undefined,
          autoAnalyze,
        });
        if (err) {
          setErrorMsg(err);
          return;
        }
        setTitle("");
        setSelectedFile(null);
        onOpenChange(false);
      } finally {
        setSaving(false);
      }
      return;
    }

    if (!isEditing && tab === "url") {
      if (!importUrl.trim() || !onIngestUrl) return;
      setSaving(true);
      try {
        const err = await onIngestUrl({
          url: importUrl.trim(),
          title: title.trim() || undefined,
          autoAnalyze,
        });
        if (err) {
          setErrorMsg(err);
          return;
        }
        setTitle("");
        setImportUrl("");
        onOpenChange(false);
      } finally {
        setSaving(false);
      }
      return;
    }

    if (!title.trim() || !content.trim()) return;
    setSaving(true);
    try {
      const err = await onAddDoc({
        id: editingDoc?.id,
        title: title.trim(),
        content: content.trim(),
        autoAnalyze,
      });
      if (typeof err === "string" && err) {
        setErrorMsg(err);
        return;
      }
      setTitle("");
      setContent("");
      onOpenChange(false);
    } finally {
      setSaving(false);
    }
  }

  const canSubmit = isEditing
    ? Boolean(title.trim() && content.trim())
    : tab === "file"
      ? Boolean(selectedFile)
      : tab === "url"
        ? Boolean(importUrl.trim())
        : Boolean(title.trim() && content.trim());

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-border bg-[#0b0c0f] text-foreground sm:max-w-[540px]">
        <DialogHeader>
          <DialogTitle className="text-base font-medium">
            {isEditing
              ? "Edit Brain Vault document"
              : "Add Brain Vault document"}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {isEditing
              ? `Updates this document in ${workspaceName} and re-analyzes SOPs (preserving edited & approved rules).`
              : `Saved strictly inside ${workspaceName} (RLS isolated) to power rules, tasks, and drafts.`}
          </DialogDescription>
        </DialogHeader>

        {!isEditing && onIngestFile && onIngestUrl ? (
          <div
            role="tablist"
            aria-label="Import method"
            className="grid grid-cols-3 gap-1 rounded-lg border border-border bg-[#090a0d] p-1"
          >
            {(
              [
                { id: "file", label: "Upload file", icon: Upload },
                { id: "url", label: "Import URL", icon: Globe },
                { id: "paste", label: "Paste text", icon: FileText },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              const active = tab === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setTab(opt.id);
                    setErrorMsg(null);
                  }}
                  className={cn(
                    "inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-md text-xs font-medium transition-colors duration-150",
                    active
                      ? "bg-white/[0.08] text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Icon className="size-3.5" strokeWidth={1.6} />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        ) : null}

        {errorMsg ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-destructive/45 bg-destructive/10 px-3 py-2 text-xs text-destructive"
          >
            <AlertCircle className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.8} />
            <span>{errorMsg}</span>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {!isEditing && tab === "file" ? (
            <FieldGroup>
              <Field>
                <FieldLabel className="text-xs">Document file</FieldLabel>
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragOver(true);
                  }}
                  onDragLeave={() => setIsDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragOver(false);
                    const dropped = e.dataTransfer.files?.[0] ?? null;
                    handlePickedFile(dropped);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-4 py-7 text-center transition-colors duration-150",
                    isDragOver
                      ? "border-primary bg-primary/10"
                      : "border-border bg-white/[0.015] hover:border-white/25 hover:bg-white/[0.03]"
                  )}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.docx,.md,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/markdown,text/plain"
                    className="hidden"
                    onChange={(e) =>
                      handlePickedFile(e.target.files?.[0] ?? null)
                    }
                  />
                  {selectedFile ? (
                    <div className="flex w-full items-center justify-between gap-2 rounded-md border border-primary/35 bg-[#13131b] px-3 py-2 text-left">
                      <div className="flex min-w-0 items-center gap-2">
                        <FileText
                          className="size-4 shrink-0 text-primary"
                          strokeWidth={1.6}
                        />
                        <div className="flex min-w-0 flex-col">
                          <span className="truncate font-mono text-xs text-foreground">
                            {selectedFile.name}
                          </span>
                          <span className="font-mono text-[10px] text-muted-foreground">
                            {formatFileBytes(selectedFile.size)}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label="Remove selected file"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedFile(null);
                          if (fileInputRef.current) {
                            fileInputRef.current.value = "";
                          }
                        }}
                        className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded text-muted-foreground hover:bg-white/[0.06] hover:text-foreground"
                      >
                        <X className="size-3.5" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <Upload
                        className="size-5 text-primary/85"
                        strokeWidth={1.6}
                      />
                      <div className="flex flex-col gap-0.5">
                        <span className="text-xs font-medium text-foreground">
                          Drop file here or click to browse
                        </span>
                        <span className="font-mono text-[10px] text-muted-foreground">
                          .pdf (max 40 pages), .docx, .md, .txt · Max 5 MB
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </Field>
              <Field>
                <FieldLabel htmlFor="vault-file-title" className="text-xs">
                  Custom title (optional)
                </FieldLabel>
                <Input
                  id="vault-file-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Leave blank to use file name"
                  className="h-9 text-xs"
                />
              </Field>
            </FieldGroup>
          ) : !isEditing && tab === "url" ? (
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="vault-import-url" className="text-xs">
                  Public URL or Google Docs link
                </FieldLabel>
                <Input
                  id="vault-import-url"
                  type="url"
                  value={importUrl}
                  onChange={(e) => setImportUrl(e.target.value)}
                  placeholder="https://docs.google.com/document/d/... or https://..."
                  required
                  className="h-9 text-xs"
                />
                <span className="text-[11px] text-muted-foreground">
                  Public webpages or Google Docs with &ldquo;Anyone with the link
                  can view&rdquo; enabled.
                </span>
              </Field>
              <Field>
                <FieldLabel htmlFor="vault-url-title" className="text-xs">
                  Custom title (optional)
                </FieldLabel>
                <Input
                  id="vault-url-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Leave blank to auto-detect page title"
                  className="h-9 text-xs"
                />
              </Field>
            </FieldGroup>
          ) : (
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
          )}

          {!isEditing ? (
            <label className="flex cursor-pointer items-center gap-2 rounded-md border border-border/70 bg-white/[0.015] px-3 py-2 text-xs text-muted-foreground">
              <input
                type="checkbox"
                checked={autoAnalyze}
                onChange={(e) => setAutoAnalyze(e.target.checked)}
                className="size-3.5 accent-[#7c6bf0]"
              />
              <span className="text-foreground/90">
                Auto-analyze SOPs after saving
              </span>
              <span className="ml-auto font-mono text-[10px] text-muted-foreground">
                Pending review
              </span>
            </label>
          ) : null}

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
              disabled={saving || !canSubmit}
              className="cta-bone font-medium"
            >
              {saving ? <Spinner data-icon="inline-start" /> : null}
              <span>
                {isEditing
                  ? "Save & re-analyze"
                  : tab === "file"
                    ? "Upload & save"
                    : tab === "url"
                      ? "Import & save"
                      : "Save document"}
              </span>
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
