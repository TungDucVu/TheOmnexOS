"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowUp,
  BookOpen,
  Check,
  CheckCircle2,
  Circle,
  FileText,
  FolderLock,
  Inbox,
  Lock,
  RotateCw,
  ScanText,
  Send,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  PREVIEW_APP_WORKSPACES,
  type PreviewAppWorkspace,
  type PreviewThread,
} from "@/lib/sample-data";
import { cn } from "@/lib/utils";

type PreviewNav = "inbox" | "tasks" | "vault";
type InboxFilter = "all" | "unread";

export function InteractiveSandbox() {
  const [workspaceId, setWorkspaceId] = useState<string>(
    PREVIEW_APP_WORKSPACES[0].id
  );
  const [activeNav, setActiveNav] = useState<PreviewNav>("inbox");
  const [inboxFilter, setInboxFilter] = useState<InboxFilter>("all");
  const [selectedThreadId, setSelectedThreadId] = useState<string>(
    PREVIEW_APP_WORKSPACES[0].threads[0].id
  );
  const [selectedDocId, setSelectedDocId] = useState<string>(
    PREVIEW_APP_WORKSPACES[0].docs[0].id
  );

  // Interactive user state inside the live preview
  const [acceptedTaskIds, setAcceptedTaskIds] = useState<string[]>([]);
  const [completedTaskIds, setCompletedTaskIds] = useState<string[]>([]);
  const [readThreadIds, setReadThreadIds] = useState<string[]>([]);
  const [customActivity, setCustomActivity] = useState<
    Record<string, { text: string; time: string }[]>
  >({});
  const [draftInput, setDraftInput] = useState<string>("");
  const [isStreamingDraft, setIsStreamingDraft] = useState<boolean>(false);
  const [scanNonce, setScanNonce] = useState<number>(1);
  const streamTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const workspace: PreviewAppWorkspace =
    PREVIEW_APP_WORKSPACES.find((w) => w.id === workspaceId) ??
    PREVIEW_APP_WORKSPACES[0];

  const visibleThreads = workspace.threads.filter((t) => {
    if (inboxFilter === "unread") {
      return t.unread && !readThreadIds.includes(t.id);
    }
    return true;
  });

  const activeThread: PreviewThread =
    workspace.threads.find((t) => t.id === selectedThreadId) ??
    workspace.threads[0];

  const activeDoc =
    workspace.docs.find((d) => d.id === selectedDocId) ?? workspace.docs[0];

  const allWorkspaceTasks = workspace.threads.flatMap((thread) =>
    thread.tasks.map((task) => ({
      ...task,
      threadCode: thread.code,
      threadId: thread.id,
    }))
  );

  const unreadCount = workspace.threads.filter(
    (t) => t.unread && !readThreadIds.includes(t.id)
  ).length;

  useEffect(() => {
    return () => {
      if (streamTimerRef.current) clearInterval(streamTimerRef.current);
    };
  }, []);

  function clearStream() {
    if (streamTimerRef.current) {
      clearInterval(streamTimerRef.current);
      streamTimerRef.current = null;
    }
    setIsStreamingDraft(false);
  }

  function handleSwitchWorkspace(nextWs: PreviewAppWorkspace) {
    clearStream();
    setWorkspaceId(nextWs.id);
    setSelectedThreadId(nextWs.threads[0].id);
    setSelectedDocId(nextWs.docs[0].id);
    setDraftInput("");
    setScanNonce((n) => n + 1);
  }

  function handleSelectThread(thread: PreviewThread) {
    clearStream();
    setSelectedThreadId(thread.id);
    setActiveNav("inbox");
    setDraftInput("");
    if (thread.unread && !readThreadIds.includes(thread.id)) {
      setReadThreadIds((prev) => [...prev, thread.id]);
    }
  }

  function handleToggleAcceptTask(taskId: string, taskTitle: string) {
    const alreadyAccepted = acceptedTaskIds.includes(taskId);
    setAcceptedTaskIds((prev) =>
      alreadyAccepted ? prev.filter((id) => id !== taskId) : [...prev, taskId]
    );
    if (!alreadyAccepted) {
      setCustomActivity((prev) => ({
        ...prev,
        [activeThread.id]: [
          ...(prev[activeThread.id] ?? []),
          { text: `Added task "${taskTitle}"`, time: "Just now" },
        ],
      }));
    }
  }

  function handleToggleCompleteTask(taskId: string) {
    setCompletedTaskIds((prev) =>
      prev.includes(taskId)
        ? prev.filter((id) => id !== taskId)
        : [...prev, taskId]
    );
  }

  function handleStreamAiDraft() {
    clearStream();
    const target = activeThread.aiDraft;
    setDraftInput("");
    setIsStreamingDraft(true);
    let cursor = 0;
    streamTimerRef.current = setInterval(() => {
      cursor = Math.min(cursor + 4, target.length);
      setDraftInput(target.slice(0, cursor));
      if (cursor >= target.length) {
        clearStream();
      }
    }, 18);
  }

  function handleSendReply() {
    const text = draftInput.trim();
    if (!text) return;
    clearStream();
    setCustomActivity((prev) => ({
      ...prev,
      [activeThread.id]: [
        ...(prev[activeThread.id] ?? []),
        { text: `You replied: "${text}"`, time: "Just now" },
      ],
    }));
    setDraftInput("");
  }

  const threadActivity = [
    ...activeThread.activity,
    ...(customActivity[activeThread.id] ?? []),
  ];

  return (
    <div className="surface-float overflow-hidden rounded-xl border border-white/[0.09] bg-[#0d0e11]">
      {/* Mobile-only top switcher bar (keeps 390px viewports clean and usable) */}
      <div className="flex items-center justify-between gap-2 border-b border-border bg-sidebar px-3 py-2.5 lg:hidden">
        <div className="flex items-center gap-1">
          {PREVIEW_APP_WORKSPACES.map((ws) => (
            <Button
              key={ws.id}
              type="button"
              size="xs"
              variant={ws.id === workspace.id ? "secondary" : "ghost"}
              onClick={() => handleSwitchWorkspace(ws)}
            >
              {ws.shortName}
            </Button>
          ))}
        </div>
        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
          <Lock className="size-3" strokeWidth={1.5} />
          Private
        </span>
      </div>

      {/* Linear-style 3-pane desktop app frame */}
      <div className="grid min-h-[540px] grid-cols-1 lg:grid-cols-12">
        {/* PANE 1: Left Navigation & Workspace Isolation Sidebar */}
        <aside className="hidden flex-col justify-between border-r border-border bg-[#0a0b0d] p-3 lg:col-span-3 lg:flex">
          <div className="flex flex-col gap-5">
            {/* Active Workspace Header */}
            <div className="flex items-center justify-between px-2 pt-0.5">
              <div className="flex min-w-0 items-center gap-2">
                <Image
                  src="/brand/theomnex-mark.png"
                  alt="TheOmnexOS"
                  width={16}
                  height={16}
                  className="size-4 shrink-0 object-contain"
                />
                <span className="truncate text-[13px] font-medium text-foreground">
                  {workspace.name}
                </span>
              </div>
              <span className="font-mono text-[11px] text-muted-foreground">
                Private
              </span>
            </div>

            {/* Primary Views */}
            <nav className="flex flex-col gap-0.5" aria-label="Preview views">
              <button
                type="button"
                onClick={() => setActiveNav("inbox")}
                className={cn(
                  "flex h-8 items-center justify-between rounded-md px-2 text-[13px] transition-colors duration-150",
                  activeNav === "inbox"
                    ? "bg-white/[0.07] font-medium text-foreground"
                    : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground"
                )}
              >
                <span className="flex items-center gap-2">
                  <Inbox className="size-4 shrink-0" strokeWidth={1.5} />
                  <span>Inbox</span>
                </span>
                {unreadCount > 0 ? (
                  <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                    {unreadCount}
                  </span>
                ) : null}
              </button>

              <button
                type="button"
                onClick={() => setActiveNav("tasks")}
                className={cn(
                  "flex h-8 items-center justify-between rounded-md px-2 text-[13px] transition-colors duration-150",
                  activeNav === "tasks"
                    ? "bg-white/[0.07] font-medium text-foreground"
                    : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground"
                )}
              >
                <span className="flex items-center gap-2">
                  <ScanText className="size-4 shrink-0" strokeWidth={1.5} />
                  <span>Ghost Tasks</span>
                </span>
                <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                  {allWorkspaceTasks.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveNav("vault")}
                className={cn(
                  "flex h-8 items-center justify-between rounded-md px-2 text-[13px] transition-colors duration-150",
                  activeNav === "vault"
                    ? "bg-white/[0.07] font-medium text-foreground"
                    : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground"
                )}
              >
                <span className="flex items-center gap-2">
                  <BookOpen className="size-4 shrink-0" strokeWidth={1.5} />
                  <span>Brain Vault</span>
                </span>
                <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                  {workspace.docs.length}
                </span>
              </button>
            </nav>

            {/* Isolated Workspaces Switcher */}
            <div className="flex flex-col gap-1">
              <span className="px-2 pb-1 text-xs text-muted-foreground">
                Workspaces
              </span>
              {PREVIEW_APP_WORKSPACES.map((ws) => {
                const isActive = ws.id === workspace.id;
                return (
                  <button
                    key={ws.id}
                    type="button"
                    onClick={() => handleSwitchWorkspace(ws)}
                    className={cn(
                      "flex h-8 items-center justify-between rounded-md px-2 text-left text-[13px] transition-colors duration-150",
                      isActive
                        ? "bg-white/[0.07] font-medium text-foreground"
                        : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground"
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <FolderLock
                        className="size-4 shrink-0 text-muted-foreground"
                        strokeWidth={1.5}
                      />
                      <span className="truncate">{ws.name}</span>
                    </span>
                    {isActive ? (
                      <span className="size-1.5 shrink-0 rounded-full bg-primary" />
                    ) : null}
                  </button>
                );
              })}
            </div>

            {/* Active Workspace Brain Vault Shortcuts */}
            <div className="flex flex-col gap-1">
              <span className="px-2 pb-1 text-xs text-muted-foreground">
                Vault docs
              </span>
              {workspace.docs.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => {
                    setSelectedDocId(doc.id);
                    setActiveNav("vault");
                  }}
                  className={cn(
                    "flex h-8 items-center gap-2 rounded-md px-2 text-left text-xs transition-colors duration-150",
                    activeNav === "vault" && activeDoc.id === doc.id
                      ? "bg-white/[0.07] font-medium text-foreground"
                      : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground"
                  )}
                >
                  <FileText className="size-3.5 shrink-0" strokeWidth={1.5} />
                  <span className="truncate font-mono">{doc.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Bottom Privacy Status */}
          <div className="flex items-center justify-between border-t border-border pt-3 px-2 font-mono text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="size-3 text-[#4cc38a]" strokeWidth={1.5} />
              Private workspace
            </span>
            <span>Isolated</span>
          </div>
        </aside>

        {/* PANE 2: Middle Feed (Inbox / Ghost Tasks / Brain Vault list) */}
        <div className="flex flex-col border-b border-border bg-[#0e0f12] lg:col-span-4 lg:border-r lg:border-b-0">
          {/* Feed Header + Filters */}
          <div className="flex h-12 items-center justify-between border-b border-border px-4">
            <span className="text-[13px] font-medium text-foreground">
              {activeNav === "inbox"
                ? "Inbox"
                : activeNav === "tasks"
                  ? "Ghost Tasks"
                  : "Brain Vault"}
            </span>

            {activeNav === "inbox" ? (
              <div className="flex items-center gap-1">
                {(["all", "unread"] as const).map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setInboxFilter(filter)}
                    className={cn(
                      "rounded-md px-2 py-1 text-xs capitalize transition-colors duration-150",
                      inboxFilter === filter
                        ? "bg-white/[0.08] font-medium text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            ) : (
              <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                {activeNav === "tasks"
                  ? `${allWorkspaceTasks.length} items`
                  : `${workspace.docs.length} docs`}
              </span>
            )}
          </div>

          {/* Feed Rows */}
          <div className="flex flex-1 flex-col divide-y divide-border/70">
            {activeNav === "inbox" &&
              (visibleThreads.length === 0 ? (
                <div className="p-6 text-center text-xs text-muted-foreground">
                  All threads read
                </div>
              ) : (
                visibleThreads.map((thread) => {
                  const isSelected = thread.id === activeThread.id;
                  const isUnread =
                    thread.unread && !readThreadIds.includes(thread.id);
                  return (
                    <button
                      key={thread.id}
                      type="button"
                      onClick={() => handleSelectThread(thread)}
                      className={cn(
                        "flex w-full items-start gap-3 px-4 py-3 text-left transition-colors duration-150",
                        isSelected
                          ? "bg-white/[0.06]"
                          : "hover:bg-white/[0.03]"
                      )}
                    >
                      <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border border-white/10 bg-secondary font-mono text-[11px] font-medium text-foreground">
                        {thread.initials}
                      </span>
                      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-[13px] font-medium text-foreground">
                            {thread.title}
                          </span>
                          <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
                            {thread.time}
                          </span>
                        </div>
                        <p className="truncate text-xs text-muted-foreground">
                          {thread.sender}: {thread.body}
                        </p>
                      </div>
                      {isUnread ? (
                        <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                      ) : null}
                    </button>
                  );
                })
              ))}

            {activeNav === "tasks" &&
              allWorkspaceTasks.map((task) => {
                const isDone = completedTaskIds.includes(task.id);
                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => handleToggleCompleteTask(task.id)}
                    className="flex w-full items-start justify-between gap-3 px-4 py-3 text-left transition-colors duration-150 hover:bg-white/[0.03]"
                  >
                    <div className="flex min-w-0 items-start gap-2.5">
                      {isDone ? (
                        <CheckCircle2
                          className="mt-0.5 size-4 shrink-0 text-primary"
                          strokeWidth={1.5}
                        />
                      ) : (
                        <Circle
                          className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                          strokeWidth={1.5}
                        />
                      )}
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <span
                          className={cn(
                            "truncate text-[13px]",
                            isDone
                              ? "text-muted-foreground line-through"
                              : "font-medium text-foreground"
                          )}
                        >
                          {task.title}
                        </span>
                        <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                          {task.threadCode} · {task.due}
                        </span>
                      </div>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 font-mono text-[11px] capitalize",
                        task.priority === "high"
                          ? "text-primary"
                          : "text-muted-foreground"
                      )}
                    >
                      {task.priority}
                    </span>
                  </button>
                );
              })}

            {activeNav === "vault" &&
              workspace.docs.map((doc) => {
                const isSelected = doc.id === activeDoc.id;
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => setSelectedDocId(doc.id)}
                    className={cn(
                      "flex w-full items-start justify-between gap-3 px-4 py-3 text-left transition-colors duration-150",
                      isSelected ? "bg-white/[0.06]" : "hover:bg-white/[0.03]"
                    )}
                  >
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="truncate font-mono text-xs font-medium text-foreground">
                        {doc.name}
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        {doc.summary}
                      </span>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                      {doc.updated}
                    </span>
                  </button>
                );
              })}
          </div>
        </div>

        {/* PANE 3: Right Inspector + Ghost Task Intelligence + Live Draft Composer */}
        <div className="flex flex-col justify-between bg-[#111216] lg:col-span-5">
          {activeNav === "vault" ? (
            <div className="flex flex-1 flex-col">
              <div className="flex h-12 items-center justify-between border-b border-border px-5">
                <span className="truncate font-mono text-xs text-foreground">
                  {activeDoc.name}
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  Private · workspace only
                </span>
              </div>
              <div className="flex flex-col gap-4 p-5">
                <div className="flex flex-col gap-1">
                  <h3 className="text-base font-medium text-foreground">
                    {activeDoc.name}
                  </h3>
                  <span className="text-xs text-muted-foreground">
                    Voice: {workspace.tone} · Updated {activeDoc.updated}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {activeDoc.content}
                </p>
                <div className="rounded-lg border border-border bg-white/[0.02] p-3.5 font-mono text-xs text-muted-foreground">
                  Only AI drafts inside{" "}
                  <span className="text-foreground">{workspace.name}</span> can
                  read this document.
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Top Thread Breadcrumb */}
              <div className="flex h-12 items-center justify-between gap-2 border-b border-border px-5">
                <div className="flex min-w-0 items-center gap-2 text-xs">
                  <span className="font-mono text-muted-foreground">
                    {activeThread.code}
                  </span>
                  <span className="truncate font-medium text-foreground">
                    {activeThread.title}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setScanNonce((n) => n + 1)}
                  className="press-tactile inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-white/[0.05] hover:text-foreground"
                >
                  <RotateCw
                    key={scanNonce}
                    className={cn(
                      "size-3",
                      scanNonce > 1 && "animate-spin-once"
                    )}
                    strokeWidth={1.5}
                  />
                  Re-scan
                </button>
              </div>

              {/* Detail Content */}
              <div
                key={activeThread.id}
                className="animate-pane-enter flex flex-1 flex-col gap-5 p-5"
              >
                <div className="flex flex-col gap-2">
                  <h3 className="text-base font-medium tracking-[-0.01em] text-foreground">
                    {activeThread.title}
                  </h3>
                  <p className="text-[13px] leading-relaxed text-muted-foreground">
                    {activeThread.body}
                  </p>
                </div>

                {/* Signature Moment: Ghost Task Detector Card (Linear Triage Intelligence style) */}
                <div
                  key={`${scanNonce}-${activeThread.id}`}
                  className="animate-row-enter flex flex-col gap-3 rounded-lg border border-white/[0.08] bg-white/[0.02] p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-xs font-medium text-foreground">
                      <ScanText
                        className="size-3.5 text-primary"
                        strokeWidth={1.5}
                      />
                      Ghost Task Detector
                    </span>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      Click to accept
                    </span>
                  </div>

                  {/* Detected Tasks Row */}
                  <div className="grid grid-cols-12 items-start gap-2 text-xs">
                    <span className="col-span-3 pt-1 text-muted-foreground">
                      Detected
                    </span>
                    <div className="col-span-9 flex flex-wrap gap-1.5">
                      {activeThread.tasks.map((task) => {
                        const accepted = acceptedTaskIds.includes(task.id);
                        return (
                          <button
                            key={task.id}
                            type="button"
                            onClick={() =>
                              handleToggleAcceptTask(task.id, task.title)
                            }
                            className={cn(
                              "press-tactile inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-left text-xs",
                              accepted
                                ? "border-primary/50 bg-primary/15 text-foreground"
                                : "border-border bg-secondary/70 text-foreground hover:border-white/20"
                            )}
                          >
                            {accepted ? (
                              <Check
                                className="size-3 shrink-0 text-primary"
                                strokeWidth={2}
                              />
                            ) : (
                              <span
                                className={cn(
                                  "size-1.5 shrink-0 rounded-full",
                                  task.priority === "high"
                                    ? "bg-primary"
                                    : "bg-muted-foreground"
                                )}
                              />
                            )}
                            <span>{task.title}</span>
                            <span className="shrink-0 whitespace-nowrap font-mono text-[10px] tabular-nums text-muted-foreground">
                              {task.due}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Brain Vault Match Row */}
                  <div className="grid grid-cols-12 items-center gap-2 text-xs">
                    <span className="col-span-3 text-muted-foreground">
                      Vault match
                    </span>
                    <div className="col-span-9 flex min-w-0 items-center gap-2">
                      <span className="shrink-0 font-mono text-[11px] text-foreground">
                        {activeThread.vaultDoc}
                      </span>
                      <span className="truncate text-[11px] text-muted-foreground">
                        {activeThread.vaultExcerpt}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Activity Timeline */}
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-medium text-foreground">
                    Activity
                  </span>
                  <div className="flex flex-col gap-1.5">
                    {threadActivity.map((entry, idx) => (
                      <div
                        key={`${entry.text}-${idx}`}
                        className="animate-row-enter flex items-baseline justify-between gap-3 text-xs text-muted-foreground"
                      >
                        <span className="truncate">· {entry.text}</span>
                        <span className="shrink-0 font-mono text-[11px] tabular-nums">
                          {entry.time}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom Interactive AI Draft & Reply Composer */}
              <div className="border-t border-border p-4">
                <div className="flex flex-col gap-2 rounded-lg border border-border bg-[#0d0e11] p-2.5 focus-within:border-white/20">
                  <textarea
                    id="preview-draft-reply"
                    name="preview-draft-reply"
                    aria-label="Draft reply"
                    rows={2}
                    value={draftInput}
                    onChange={(e) => setDraftInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSendReply();
                      }
                    }}
                    placeholder={`Draft reply in ${workspace.tone.toLowerCase()} voice...`}
                    className="w-full resize-none bg-transparent text-xs leading-relaxed text-foreground placeholder:text-muted-foreground focus:outline-none"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <Button
                      type="button"
                      size="xs"
                      variant="secondary"
                      disabled={isStreamingDraft}
                      onClick={handleStreamAiDraft}
                    >
                      <Send data-icon="inline-start" strokeWidth={1.5} />
                      {isStreamingDraft ? "Drafting..." : "AI Draft"}
                    </Button>

                    <button
                      type="button"
                      onClick={handleSendReply}
                      disabled={!draftInput.trim()}
                      aria-label="Send reply"
                      className="press-tactile flex size-6 items-center justify-center rounded-md bg-secondary text-foreground hover:bg-white/15 disabled:opacity-40"
                    >
                      <ArrowUp className="size-3.5" strokeWidth={1.75} />
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
