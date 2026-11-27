"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Circle,
  Clock,
  FileText,
  Inbox,
  Lock,
  LogOut,
  Plus,
  RotateCw,
  ScanText,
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
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
  PREVIEW_APP_WORKSPACES,
  type DraftVoice,
  type KnowledgeRecord,
  type PreviewAppWorkspace,
  type PreviewGhostTask,
  type PreviewThread,
  type TaskRecord,
  type WorkspaceRecord,
} from "@/lib/sample-data";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import {
  sectionToView,
  slugifyWorkspaceName,
  workspacePath,
  type OmnexAppView,
  type WorkspaceRouteSection,
} from "@/lib/workspace-routing";

type TodoFilter = "all" | "open" | "done";

const VOICE_OPTIONS: readonly { id: DraftVoice; label: string }[] = [
  { id: "direct", label: "Direct" },
  { id: "warm", label: "Warm" },
  { id: "executive", label: "Executive" },
];

const CALENDAR_DAYS = [
  { col: 1, day: "Mon", date: "27", isToday: true },
  { col: 2, day: "Tue", date: "28", isToday: false },
  { col: 3, day: "Wed", date: "29", isToday: false },
  { col: 4, day: "Thu", date: "30", isToday: false },
  { col: 5, day: "Fri", date: "31", isToday: false },
] as const;

interface BodySegment {
  text: string;
  taskId?: string;
}

function buildHighlightedSegments(
  body: string,
  tasks: PreviewGhostTask[]
): BodySegment[] {
  const matches: { start: number; end: number; taskId: string }[] = [];

  for (const task of tasks) {
    if (!task.sourcePhrase) continue;
    const idx = body.indexOf(task.sourcePhrase);
    if (idx !== -1) {
      matches.push({
        start: idx,
        end: idx + task.sourcePhrase.length,
        taskId: task.id,
      });
    }
  }

  matches.sort((a, b) => a.start - b.start);

  const segments: BodySegment[] = [];
  let cursor = 0;

  for (const match of matches) {
    if (match.start < cursor) continue;
    if (match.start > cursor) {
      segments.push({ text: body.slice(cursor, match.start) });
    }
    segments.push({
      text: body.slice(match.start, match.end),
      taskId: match.taskId,
    });
    cursor = match.end;
  }

  if (cursor < body.length) {
    segments.push({ text: body.slice(cursor) });
  }

  return segments.length > 0 ? segments : [{ text: body }];
}

function SourceChannelIcon({
  type,
  className,
}: {
  type: PreviewThread["sourceChannel"]["type"];
  className?: string;
}) {
  if (type === "email") {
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
  if (type === "slack") {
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

function hydrateWorkspaceData(
  ws: WorkspaceRecord,
  index: number,
  knowledge: KnowledgeRecord[],
  tasks: TaskRecord[]
): PreviewAppWorkspace {
  const bySlug = PREVIEW_APP_WORKSPACES.find(
    (p) => slugifyWorkspaceName(p.name) === slugifyWorkspaceName(ws.name)
  );
  const template =
    bySlug ?? PREVIEW_APP_WORKSPACES[index % PREVIEW_APP_WORKSPACES.length];

  const wsDocs = knowledge.filter((k) => k.workspace_id === ws.id);
  const docs =
    wsDocs.length > 0
      ? wsDocs.map((k) => ({
          id: k.id,
          name: k.title,
          summary:
            k.content.length > 72
              ? `${k.content.slice(0, 72).trim()}...`
              : k.content,
          updated: "Synced",
          content: k.content,
        }))
      : template.docs;

  const wsTasks = tasks.filter((t) => t.workspace_id === ws.id);
  const threads = template.threads.map((thread, tIdx) => {
    if (tIdx !== 0 || wsTasks.length === 0) return thread;
    return {
      ...thread,
      tasks: wsTasks.slice(0, 3).map((t, i) => ({
        id: t.id,
        title: t.title,
        due: t.due_date ?? "Upcoming",
        dueType: t.due_date ? ("explicit" as const) : ("relative" as const),
        priority: t.priority ?? "medium",
        sourcePhrase: t.source_snippet ?? "",
        calendar: {
          startCol: ((i % 3) + 1) as 1 | 2 | 3 | 4 | 5,
          endCol: (Math.min(5, (i % 3) + 2)) as 1 | 2 | 3 | 4 | 5,
          keywords: t.title.slice(0, 22),
          exactTime: t.due_date ?? "Scheduled",
        },
      })),
    };
  });

  return {
    id: ws.id,
    name: ws.name,
    shortName: ws.name.split(":").pop()?.trim() || ws.name,
    wsCode: template.wsCode,
    tone: ws.tone_of_voice || template.tone,
    docs,
    threads,
  };
}

export interface OmnexAppShellProps {
  initialWorkspaces: WorkspaceRecord[];
  initialKnowledge: KnowledgeRecord[];
  initialTasks: TaskRecord[];
  activeWorkspaceId: string;
  activeSection: WorkspaceRouteSection;
  userEmail: string | null;
  supabaseConfigured: boolean;
  geminiConfigured: boolean;
}

export function OmnexAppShell({
  initialWorkspaces,
  initialKnowledge,
  initialTasks,
  activeWorkspaceId,
  activeSection,
  userEmail,
  supabaseConfigured,
  geminiConfigured,
}: OmnexAppShellProps) {
  const router = useRouter();
  const [workspaces, setWorkspaces] =
    useState<WorkspaceRecord[]>(initialWorkspaces);
  const [knowledge] = useState<KnowledgeRecord[]>(initialKnowledge);
  const [tasks] = useState<TaskRecord[]>(initialTasks);
  const [isPending, startTransition] = useTransition();

  const [createOpen, setCreateOpen] = useState(false);
  const [newWsName, setNewWsName] = useState("");
  const [newWsTone, setNewWsTone] = useState("Direct, concise, executive");

  const activeView: OmnexAppView = sectionToView(activeSection);

  const hydratedWorkspaces = useMemo(
    () =>
      workspaces.map((ws, idx) =>
        hydrateWorkspaceData(ws, idx, knowledge, tasks)
      ),
    [workspaces, knowledge, tasks]
  );

  const workspace =
    hydratedWorkspaces.find((w) => w.id === activeWorkspaceId) ??
    hydratedWorkspaces[0] ??
    PREVIEW_APP_WORKSPACES[0];

  const [threadsDropdownOpen, setThreadsDropdownOpen] = useState<boolean>(true);
  const [selectedThreadId, setSelectedThreadId] = useState<string>(
    workspace.threads[0].id
  );
  const [selectedDocId, setSelectedDocId] = useState<string>(
    workspace.docs[0].id
  );
  const [selectedCalendarId, setSelectedCalendarId] = useState<string>(
    workspace.threads[0].tasks[0]?.id ?? ""
  );
  const [selectedTodoId, setSelectedTodoId] = useState<string>(
    workspace.threads[0].tasks[0]?.id ?? ""
  );
  const [todoFilter, setTodoFilter] = useState<TodoFilter>("all");
  const [completedTaskIds, setCompletedTaskIds] = useState<string[]>([]);
  const [linkedTaskId, setLinkedTaskId] = useState<string | null>(null);
  const [acceptedTaskIds, setAcceptedTaskIds] = useState<string[]>([]);
  const [voice, setVoice] = useState<DraftVoice>("direct");
  const [voiceMenuOpen, setVoiceMenuOpen] = useState<boolean>(false);
  const [draftText, setDraftText] = useState<string>(
    workspace.threads[0].roughDraft
  );
  const [isRoughDraft, setIsRoughDraft] = useState<boolean>(true);
  const [isApproved, setIsApproved] = useState<boolean>(false);
  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [regenNonce, setRegenNonce] = useState<number>(0);

  const streamTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const highlightRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const voiceMenuRef = useRef<HTMLDivElement | null>(null);

  const activeThread: PreviewThread =
    workspace.threads.find((t) => t.id === selectedThreadId) ??
    workspace.threads[0];

  const activeDoc =
    workspace.docs.find((d) => d.id === selectedDocId) ?? workspace.docs[0];

  const calendarEntries = workspace.threads.flatMap((thread) =>
    thread.tasks.map((task) => ({
      id: task.id,
      title: task.title,
      due: task.due,
      dueType: task.dueType,
      sourcePhrase: task.sourcePhrase,
      sender: thread.sender,
      time: thread.time,
      sourceChannel: thread.sourceChannel,
      threadId: thread.id,
      threadTitle: thread.title,
      vaultDoc: thread.vaultDoc,
      vaultExcerpt: thread.vaultExcerpt,
      startCol: task.calendar.startCol,
      endCol: task.calendar.endCol,
      keywords: task.calendar.keywords,
      exactTime: task.calendar.exactTime,
    }))
  );

  const activeCalendarEntry =
    calendarEntries.find((entry) => entry.id === selectedCalendarId) ??
    calendarEntries[0];

  const visibleTodoEntries = calendarEntries.filter((entry) => {
    const isDone = completedTaskIds.includes(entry.id);
    if (todoFilter === "open") return !isDone;
    if (todoFilter === "done") return isDone;
    return true;
  });

  const activeTodoEntry =
    visibleTodoEntries.find((entry) => entry.id === selectedTodoId) ??
    visibleTodoEntries[0] ??
    calendarEntries[0];

  const openTodoCount = calendarEntries.filter(
    (entry) => !completedTaskIds.includes(entry.id)
  ).length;
  const doneTodoCount = calendarEntries.length - openTodoCount;

  const bodySegments = buildHighlightedSegments(
    activeThread.body,
    activeThread.tasks
  );

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setVoiceMenuOpen(false);
    }
    function onClickOutside(e: MouseEvent) {
      if (
        voiceMenuRef.current &&
        !voiceMenuRef.current.contains(e.target as Node)
      ) {
        setVoiceMenuOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("mousedown", onClickOutside);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("mousedown", onClickOutside);
      if (streamTimerRef.current) clearInterval(streamTimerRef.current);
    };
  }, []);

  function clearStream() {
    if (streamTimerRef.current) {
      clearInterval(streamTimerRef.current);
      streamTimerRef.current = null;
    }
    setIsStreaming(false);
  }

  function handleSelectThread(nextThread: PreviewThread) {
    clearStream();
    setSelectedThreadId(nextThread.id);
    setLinkedTaskId(null);
    setIsApproved(false);
    setIsRoughDraft(true);
    setDraftText(nextThread.roughDraft);

    const matchingDoc = workspace.docs.find(
      (doc) => doc.name === nextThread.vaultDoc
    );
    if (matchingDoc) {
      setSelectedDocId(matchingDoc.id);
    }
  }

  function handleSelectVoice(nextVoice: DraftVoice) {
    setVoice(nextVoice);
    setVoiceMenuOpen(false);
  }

  function handleRegenerateDraft(overrideVoice?: DraftVoice) {
    clearStream();
    const targetVoice = overrideVoice ?? voice;
    const target = activeThread.voiceDrafts[targetVoice];
    setIsApproved(false);
    setIsRoughDraft(false);
    setDraftText("");
    setIsStreaming(true);
    setRegenNonce((n) => n + 1);

    let cursor = 0;
    streamTimerRef.current = setInterval(() => {
      cursor = Math.min(cursor + 6, target.length);
      setDraftText(target.slice(0, cursor));
      if (cursor >= target.length) {
        clearStream();
      }
    }, 16);
  }

  function handleToggleAcceptTask(taskId: string) {
    setAcceptedTaskIds((prev) =>
      prev.includes(taskId)
        ? prev.filter((id) => id !== taskId)
        : [...prev, taskId]
    );
  }

  function handleToggleCompleteTask(taskId: string) {
    setCompletedTaskIds((prev) =>
      prev.includes(taskId)
        ? prev.filter((id) => id !== taskId)
        : [...prev, taskId]
    );
  }

  function handleFocusSourcePhrase(taskId: string) {
    setLinkedTaskId(taskId);
    const el = highlightRefs.current[taskId];
    if (el) {
      el.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }

  function handleCreateWorkspace() {
    const trimmed = newWsName.trim();
    if (!trimmed) return;

    startTransition(async () => {
      if (supabaseConfigured) {
        const res = await fetch("/api/workspaces", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: trimmed,
            toneOfVoice: newWsTone.trim() || "Direct, concise, executive",
          }),
        });
        if (!res.ok) {
          toast.error("Could not create workspace");
          return;
        }
        const json = (await res.json()) as { workspace?: WorkspaceRecord };
        if (json.workspace) {
          setWorkspaces((prev) => [...prev, json.workspace!]);
          setCreateOpen(false);
          setNewWsName("");
          toast.success(`Created ${json.workspace.name}`);
          router.push(workspacePath(json.workspace.name, "workspace"));
        }
      } else {
        const created: WorkspaceRecord = {
          id: `local-${Date.now()}`,
          user_id: "preview",
          name: trimmed,
          tone_of_voice: newWsTone.trim() || "Direct, concise, executive",
          created_at: new Date().toISOString(),
        };
        setWorkspaces((prev) => [...prev, created]);
        setCreateOpen(false);
        setNewWsName("");
        toast.success(`Created ${created.name} (preview)`);
        router.push(workspacePath(created.name, "workspace"));
      }
    });
  }

  async function handleSignOut() {
    if (!supabaseConfigured) {
      router.push("/login");
      return;
    }
    const supabase = createClient();
    await supabase?.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  const navItems: readonly {
    id: OmnexAppView;
    section: WorkspaceRouteSection;
    label: string;
    count: number;
    icon: typeof Inbox;
  }[] = [
    {
      id: "threads",
      section: "incoming_threads",
      label: "Incoming threads",
      count: workspace.threads.length,
      icon: Inbox,
    },
    {
      id: "vault",
      section: "brain_vault",
      label: "Brain Vault",
      count: workspace.docs.length,
      icon: BookOpen,
    },
    {
      id: "calendar",
      section: "calendar",
      label: "Calendar",
      count: calendarEntries.length,
      icon: Calendar,
    },
    {
      id: "todo",
      section: "to_do",
      label: "To-do",
      count: openTodoCount,
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="flex min-h-dvh w-full flex-col bg-[#0b0c0f] text-foreground">
      {/* TOP SEALED WORKSPACE DOCK (Exact Hero Interactive App Chrome) */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-border bg-[#090a0d] px-4 py-2.5 sm:px-5">
        <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-2.5 overflow-x-auto">
          <Link
            href={workspacePath(workspace.name, "workspace")}
            className="shrink-0 focus-visible:outline-none"
            aria-label="Workspace home"
          >
            <Image
              src="/brand/theomnex-mark.png"
              alt="TheOmnexOS"
              width={18}
              height={18}
              className="size-[18px] shrink-0 object-contain"
            />
          </Link>

          <nav
            aria-label="Switch isolated workspace"
            className="flex shrink-0 items-center gap-1"
          >
            {hydratedWorkspaces.map((ws) => {
              const isActive = ws.id === workspace.id;
              return (
                <Link
                  key={ws.id}
                  href={workspacePath(ws.name, "workspace")}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "shrink-0 whitespace-nowrap rounded-md border px-2.5 py-1 text-xs transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                    isActive
                      ? "border-white/[0.12] bg-card font-medium text-foreground"
                      : "border-transparent bg-transparent text-muted-foreground hover:bg-white/[0.04] hover:text-foreground"
                  )}
                >
                  {ws.name}
                </Link>
              );
            })}

            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
              <DialogTrigger
                render={
                  <button
                    type="button"
                    aria-label="New workspace"
                    className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md border border-transparent text-muted-foreground transition-colors duration-150 hover:border-border hover:bg-white/[0.04] hover:text-foreground"
                  />
                }
              >
                <Plus className="size-3.5" strokeWidth={1.75} />
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>New workspace</DialogTitle>
                  <DialogDescription>
                    Docs, tasks, and tone stay isolated to this workspace.
                  </DialogDescription>
                </DialogHeader>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="omnex-ws-name">Name</FieldLabel>
                    <Input
                      id="omnex-ws-name"
                      value={newWsName}
                      onChange={(e) => setNewWsName(e.target.value)}
                      placeholder="Client Acme, Q4 Launch..."
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="omnex-ws-tone">
                      Tone of voice
                    </FieldLabel>
                    <Input
                      id="omnex-ws-tone"
                      value={newWsTone}
                      onChange={(e) => setNewWsTone(e.target.value)}
                    />
                  </Field>
                </FieldGroup>
                <DialogFooter>
                  <Button
                    type="button"
                    size="sm"
                    className="cta-bone font-medium"
                    disabled={isPending || !newWsName.trim()}
                    onClick={handleCreateWorkspace}
                  >
                    {isPending ? <Spinner data-icon="inline-start" /> : null}
                    Create workspace
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2.5 font-mono text-[11px] text-muted-foreground">
          <span className="hidden items-center gap-1.5 sm:inline-flex">
            <Lock className="size-3 text-[#4cc38a]" strokeWidth={1.6} />
            <span>Private</span>
          </span>
          <span className="hidden text-border sm:inline">·</span>
          <span className="rounded border border-border bg-white/[0.02] px-1.5 py-0.5 text-[10px]">
            {supabaseConfigured
              ? geminiConfigured
                ? "Live"
                : "RLS"
              : "Preview"}
          </span>
        </div>
      </header>

      {/* MOBILE VIEW NAV (< lg): real URL links */}
      <nav
        aria-label="Workspace sections"
        className="grid grid-cols-2 gap-1.5 border-b border-border bg-[#090a0d] px-4 py-2 sm:flex sm:items-center lg:hidden"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <Link
              key={item.id}
              href={workspacePath(workspace.name, item.section)}
              className={cn(
                "inline-flex h-8 items-center justify-center gap-1.5 rounded-md border px-2.5 text-xs transition-colors duration-150 sm:justify-start",
                isActive
                  ? "border-white/[0.12] bg-card font-medium text-foreground"
                  : "border-transparent text-muted-foreground hover:bg-white/[0.04] hover:text-foreground"
              )}
            >
              <Icon className="size-3.5 shrink-0" strokeWidth={1.5} />
              <span className="truncate">{item.label}</span>
              <span className="font-mono text-[10px] text-muted-foreground">
                {item.count}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* 3-PANE OMNEX ARCHITECTURE: Slim Menu Rail (216px) | Main Split Workspace */}
      <div className="grid flex-1 grid-cols-1 lg:grid-cols-[216px_1fr]">
        {/* PANE 1: Slim Left Menu Rail */}
        <aside className="hidden flex-col justify-between border-r border-border bg-[#090a0d] p-3 lg:flex">
          <nav
            aria-label="Workspace navigation"
            className="flex flex-col gap-1"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              const isThreadsItem = item.id === "threads";
              const href = workspacePath(workspace.name, item.section);

              return (
                <div key={item.id} className="flex flex-col gap-1">
                  <div
                    className={cn(
                      "flex h-8 items-center justify-between gap-1 rounded-md px-2.5 text-xs transition-colors duration-150",
                      isActive
                        ? "bg-white/[0.07] font-medium text-foreground"
                        : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground"
                    )}
                  >
                    <Link
                      href={href}
                      onClick={() => {
                        if (isThreadsItem) setThreadsDropdownOpen(true);
                      }}
                      className="flex min-w-0 flex-1 items-center gap-2 py-1 focus-visible:outline-none"
                    >
                      <Icon
                        className={cn(
                          "size-4 shrink-0",
                          isActive ? "text-primary" : "text-muted-foreground"
                        )}
                        strokeWidth={1.5}
                      />
                      <span className="truncate">{item.label}</span>
                    </Link>

                    <span className="flex shrink-0 items-center gap-1 font-mono text-[10px] tabular-nums text-muted-foreground">
                      <span>{item.count}</span>
                      {isThreadsItem ? (
                        <button
                          type="button"
                          aria-label="Toggle incoming threads list"
                          aria-expanded={threadsDropdownOpen}
                          onClick={() =>
                            setThreadsDropdownOpen((prev) => !prev)
                          }
                          className="inline-flex size-4 cursor-pointer items-center justify-center rounded hover:text-foreground"
                        >
                          <ChevronDown
                            className={cn(
                              "size-3 transition-transform duration-150",
                              threadsDropdownOpen && "rotate-180"
                            )}
                            strokeWidth={1.75}
                          />
                        </button>
                      ) : null}
                    </span>
                  </div>

                  {/* Nested Incoming Threads Dropdown */}
                  {isThreadsItem && threadsDropdownOpen ? (
                    <div className="ml-3.5 flex flex-col gap-0.5 border-l border-border pl-2">
                      {workspace.threads.map((thread) => {
                        const isSelected =
                          activeView === "threads" &&
                          thread.id === activeThread.id;
                        return (
                          <button
                            key={thread.id}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => {
                              handleSelectThread(thread);
                              if (activeSection !== "incoming_threads") {
                                router.push(
                                  workspacePath(
                                    workspace.name,
                                    "incoming_threads"
                                  )
                                );
                              }
                            }}
                            className={cn(
                              "flex cursor-pointer flex-col gap-0.5 rounded-md px-2 py-1.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                              isSelected
                                ? "bg-white/[0.06] text-foreground"
                                : "text-muted-foreground hover:bg-white/[0.03] hover:text-foreground"
                            )}
                          >
                            <span className="truncate text-[11px] font-medium leading-tight">
                              {thread.title}
                            </span>
                            <span className="inline-flex items-center gap-1 truncate font-mono text-[10px] text-muted-foreground">
                              <SourceChannelIcon
                                type={thread.sourceChannel.type}
                                className="size-2.5 shrink-0"
                              />
                              <span className="truncate">{thread.sender}</span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </nav>

          {/* Bottom Workspace Isolation Readout + Navigation */}
          <div className="flex flex-col gap-3 border-t border-border px-2 pt-3 text-[11px] text-muted-foreground">
            <div className="flex flex-col gap-0.5">
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground/85">
                <Lock className="size-3 text-[#4cc38a]" strokeWidth={1.6} />
                <span className="truncate">{workspace.shortName} vault</span>
              </span>
              <span className="truncate font-mono text-[10px] text-muted-foreground">
                {userEmail ?? "Isolated context"}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-2.5">
              <Link
                href="/"
                className="inline-flex items-center gap-1 transition-colors duration-150 hover:text-foreground"
              >
                <ArrowLeft className="size-3" strokeWidth={1.6} />
                <span>Site</span>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex cursor-pointer items-center gap-1 transition-colors duration-150 hover:text-foreground"
              >
                <LogOut className="size-3" strokeWidth={1.6} />
                <span>{userEmail ? "Sign out" : "Sign in"}</span>
              </button>
            </div>
          </div>
        </aside>

        {/* VIEW 1: INCOMING THREADS (45/55 Split) */}
        {activeView === "threads" ? (
          <div className="grid grid-cols-1 lg:grid-cols-[45fr_55fr]">
            {/* PANE 2 (45%): Source Content + Workspace Context */}
            <div className="flex flex-col justify-between gap-6 border-b border-border bg-[#0b0c0f] p-5 lg:border-r lg:border-b-0 lg:p-6">
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-white/[0.03] px-2 py-1 text-[11px] font-medium text-foreground/90">
                    <SourceChannelIcon
                      type={activeThread.sourceChannel.type}
                      className="size-3.5 text-primary"
                    />
                    <span>{activeThread.sourceChannel.label}</span>
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    Click highlight to trace
                  </span>
                </div>

                {/* Mobile thread selector */}
                <div className="flex flex-wrap items-center gap-1.5 lg:hidden">
                  {workspace.threads.map((thread) => {
                    const isSelected = thread.id === activeThread.id;
                    return (
                      <button
                        key={thread.id}
                        type="button"
                        onClick={() => handleSelectThread(thread)}
                        className={cn(
                          "cursor-pointer rounded-md border px-2 py-1 text-xs transition-colors duration-150",
                          isSelected
                            ? "border-white/[0.12] bg-card font-medium text-foreground"
                            : "border-border bg-white/[0.02] text-muted-foreground"
                        )}
                      >
                        {thread.sender} · {thread.title}
                      </button>
                    );
                  })}
                </div>

                {/* Client Message */}
                <div
                  key={`${workspace.id}-${activeThread.id}`}
                  className="animate-pane-enter flex flex-col gap-3 rounded-lg border border-border bg-[#101116] p-4"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-border/80 pb-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-white/10 bg-secondary font-mono text-[11px] font-medium text-foreground">
                        {activeThread.initials}
                      </span>
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate text-xs font-medium text-foreground">
                          {activeThread.sender}
                        </span>
                        <span className="truncate text-[11px] text-muted-foreground">
                          {activeThread.title}
                        </span>
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
                      {activeThread.time} ago
                    </span>
                  </div>

                  <p className="text-[13px] leading-relaxed text-foreground/85">
                    {bodySegments.map((seg, idx) => {
                      if (!seg.taskId) {
                        return <span key={idx}>{seg.text}</span>;
                      }
                      const taskId = seg.taskId;
                      const isLinked = linkedTaskId === taskId;
                      return (
                        <button
                          key={`${taskId}-${idx}`}
                          ref={(el) => {
                            highlightRefs.current[taskId] = el;
                          }}
                          type="button"
                          onMouseEnter={() => setLinkedTaskId(taskId)}
                          onMouseLeave={() =>
                            setLinkedTaskId((curr) =>
                              curr === taskId ? null : curr
                            )
                          }
                          onClick={() =>
                            setLinkedTaskId((curr) =>
                              curr === taskId ? null : taskId
                            )
                          }
                          className={cn(
                            "inline cursor-pointer rounded-sm border-b px-1 py-0.5 text-left text-foreground transition-[background-color,border-color] duration-200",
                            isLinked
                              ? "border-primary bg-primary/25"
                              : "border-primary/45 bg-primary/12 hover:bg-primary/20"
                          )}
                        >
                          {seg.text}
                        </button>
                      );
                    })}
                  </p>
                </div>
              </div>

              {/* Compact Workspace Context */}
              <div className="flex flex-col gap-2 rounded-lg border border-border bg-white/[0.02] p-3.5">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-medium text-muted-foreground">
                    Workspace context
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {workspace.shortName} only
                  </span>
                </div>

                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-foreground/90">
                      <FileText
                        className="size-3 shrink-0 text-primary"
                        strokeWidth={1.6}
                      />
                      <span className="truncate">{activeDoc.name}</span>
                    </span>
                    <span className="text-[11px] leading-snug text-muted-foreground">
                      {activeDoc.summary}
                    </span>
                  </div>

                  <Link
                    href={workspacePath(workspace.name, "brain_vault")}
                    className="shrink-0 font-mono text-[10px] text-muted-foreground transition-colors duration-150 hover:text-foreground"
                  >
                    Open vault
                  </Link>
                </div>
              </div>
            </div>

            {/* PANE 3 (55%): Ghost Tasks + Voice-Matched Draft */}
            <div className="flex flex-col justify-between gap-5 bg-[#111216] p-5 lg:p-6">
              <div className="flex flex-col gap-3">
                <div className="flex h-5 items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-xs font-medium text-foreground">
                    <ScanText
                      className="size-3.5 text-primary"
                      strokeWidth={1.6}
                    />
                    <span>Ghost Tasks</span>
                  </span>
                  <span
                    className={cn(
                      "font-mono text-[11px] tabular-nums transition-colors duration-150",
                      linkedTaskId ? "text-primary" : "text-muted-foreground"
                    )}
                  >
                    {linkedTaskId
                      ? "Matched to source"
                      : `${activeThread.tasks.length} extracted`}
                  </span>
                </div>

                <div
                  key={`${workspace.id}-${activeThread.id}-tasks`}
                  className="animate-pane-enter flex flex-col gap-2.5"
                >
                  {activeThread.tasks.map((task) => {
                    const isAccepted = acceptedTaskIds.includes(task.id);
                    const isLinked = linkedTaskId === task.id;
                    const isExplicit = task.dueType === "explicit";

                    return (
                      <div
                        key={task.id}
                        onMouseEnter={() => setLinkedTaskId(task.id)}
                        onMouseLeave={() =>
                          setLinkedTaskId((curr) =>
                            curr === task.id ? null : curr
                          )
                        }
                        onClick={() => handleFocusSourcePhrase(task.id)}
                        className={cn(
                          "flex cursor-pointer flex-col gap-2 rounded-lg border p-3.5 transition-[border-color,background-color] duration-200",
                          isLinked
                            ? "border-primary/55 bg-primary/[0.08]"
                            : isExplicit
                              ? "border-white/[0.1] bg-[#16171f] hover:border-white/[0.16]"
                              : "border-border bg-white/[0.02] hover:border-white/[0.12]"
                        )}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex min-w-0 flex-col gap-1">
                            <span
                              className={cn(
                                "text-[13px] leading-snug",
                                isExplicit
                                  ? "font-medium text-foreground"
                                  : "font-normal text-foreground/90"
                              )}
                            >
                              {task.title}
                            </span>

                            <div className="flex flex-wrap items-center gap-2 text-[11px]">
                              <span
                                className={cn(
                                  "inline-flex items-center gap-1 font-mono tabular-nums",
                                  isExplicit
                                    ? "text-foreground/90"
                                    : "text-muted-foreground"
                                )}
                              >
                                <Clock
                                  className={cn(
                                    "size-3",
                                    isExplicit
                                      ? "text-primary"
                                      : "text-muted-foreground"
                                  )}
                                  strokeWidth={1.6}
                                />
                                <span>{task.due}</span>
                              </span>
                              <span className="text-border">·</span>
                              <span className="font-mono text-[10px] text-muted-foreground">
                                From {activeThread.sender} · {activeThread.time}{" "}
                                ago
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleAcceptTask(task.id);
                            }}
                            className={cn(
                              "inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors duration-150",
                              isAccepted
                                ? "border-[#4cc38a]/40 bg-[#4cc38a]/12 text-[#4cc38a]"
                                : "border-border bg-secondary/70 text-foreground hover:bg-secondary"
                            )}
                          >
                            {isAccepted ? (
                              <>
                                <Check className="size-3" strokeWidth={2} />
                                <span>Added</span>
                              </>
                            ) : (
                              <span>Accept</span>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Voice-Matched Draft Composer */}
              <div className="flex flex-col gap-3 border-t border-border pt-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-foreground">
                    Voice-matched draft
                  </span>
                  <span
                    className={cn(
                      "font-mono text-[10px] transition-colors duration-200",
                      isApproved
                        ? "text-[#4cc38a]"
                        : isRoughDraft
                          ? "text-muted-foreground"
                          : "text-primary"
                    )}
                  >
                    {isStreaming
                      ? "Regenerating..."
                      : isApproved
                        ? "Approved"
                        : isRoughDraft
                          ? "Rough draft"
                          : `Draft ready · ${
                              VOICE_OPTIONS.find((o) => o.id === voice)?.label
                            }`}
                  </span>
                </div>

                <div className="flex flex-col gap-3 rounded-lg border border-border bg-[#0b0c0f] p-3.5 focus-within:border-white/20">
                  <textarea
                    id="app-draft-composer"
                    aria-label="Voice-matched draft reply"
                    rows={4}
                    value={draftText}
                    onChange={(e) => {
                      setDraftText(e.target.value);
                      if (isApproved) setIsApproved(false);
                    }}
                    className="w-full resize-none bg-transparent text-[13px] leading-relaxed text-foreground/90 placeholder:text-muted-foreground focus:outline-none"
                  />

                  <div className="flex flex-col items-start gap-2.5 border-t border-border/70 pt-2.5">
                    <span className="font-mono text-[10px] text-muted-foreground">
                      Grounded in {workspace.shortName} vault · human approval
                      required
                    </span>

                    <div className="flex flex-wrap items-center gap-2">
                      <div ref={voiceMenuRef} className="relative">
                        <div className="inline-flex items-stretch overflow-hidden rounded-md border border-border bg-white/[0.02]">
                          <button
                            type="button"
                            disabled={isStreaming}
                            onClick={() => handleRegenerateDraft()}
                            className="inline-flex cursor-pointer items-center gap-1.5 px-2.5 py-1 text-xs text-muted-foreground transition-colors duration-150 hover:bg-white/[0.06] hover:text-foreground disabled:opacity-50"
                          >
                            <RotateCw
                              key={regenNonce}
                              className={cn(
                                "size-3",
                                regenNonce > 0 && "animate-spin-once"
                              )}
                              strokeWidth={1.6}
                            />
                            <span>Regenerate</span>
                          </button>

                          <button
                            type="button"
                            aria-label="Choose voice tone"
                            aria-expanded={voiceMenuOpen}
                            disabled={isStreaming}
                            onClick={() => setVoiceMenuOpen((prev) => !prev)}
                            className={cn(
                              "inline-flex cursor-pointer items-center gap-1 border-l border-border px-2 py-1 text-[11px] text-muted-foreground transition-colors duration-150 hover:bg-white/[0.06] hover:text-foreground disabled:opacity-50",
                              voiceMenuOpen && "bg-white/[0.06] text-foreground"
                            )}
                          >
                            <span>
                              {
                                VOICE_OPTIONS.find((o) => o.id === voice)
                                  ?.label
                              }
                            </span>
                            <ChevronDown
                              className={cn(
                                "size-3 transition-transform duration-150",
                                voiceMenuOpen && "rotate-180"
                              )}
                              strokeWidth={1.75}
                            />
                          </button>
                        </div>

                        {voiceMenuOpen ? (
                          <div
                            role="menu"
                            aria-label="Voice tone options"
                            className="animate-pane-enter absolute left-0 bottom-full z-20 mb-1.5 w-36 overflow-hidden rounded-lg border border-white/[0.1] bg-[#13141a] p-1 shadow-[0_12px_32px_rgba(0,0,0,0.65)]"
                          >
                            {VOICE_OPTIONS.map((opt) => {
                              const isSelected = voice === opt.id;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  role="menuitemradio"
                                  aria-checked={isSelected}
                                  onClick={() => handleSelectVoice(opt.id)}
                                  className={cn(
                                    "flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs transition-colors duration-150",
                                    isSelected
                                      ? "bg-white/[0.08] font-medium text-foreground"
                                      : "text-muted-foreground hover:bg-white/[0.05] hover:text-foreground"
                                  )}
                                >
                                  <span>{opt.label}</span>
                                  {isSelected ? (
                                    <Check
                                      className="size-3 text-primary"
                                      strokeWidth={2}
                                    />
                                  ) : null}
                                </button>
                              );
                            })}
                          </div>
                        ) : null}
                      </div>

                      <button
                        type="button"
                        disabled={!draftText.trim() || isStreaming}
                        onClick={() => setIsApproved((prev) => !prev)}
                        className={cn(
                          "inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1 text-xs font-medium transition-colors duration-150 disabled:opacity-40",
                          isApproved
                            ? "border-[#4cc38a]/40 bg-[#4cc38a]/15 text-[#4cc38a]"
                            : "border-primary/45 bg-primary/15 text-foreground hover:bg-primary/25"
                        )}
                      >
                        <Check className="size-3.5" strokeWidth={2} />
                        <span>{isApproved ? "Approved" : "Approve draft"}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* VIEW 2: BRAIN VAULT (45/55 Split) */}
        {activeView === "vault" ? (
          <div className="animate-pane-enter grid grid-cols-1 lg:grid-cols-[45fr_55fr]">
            <div className="flex flex-col gap-3 border-b border-border bg-[#0b0c0f] p-5 lg:border-r lg:border-b-0 lg:p-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-foreground">
                  Brain Vault documents
                </span>
                <span className="font-mono text-[10px] text-muted-foreground">
                  {workspace.shortName} only
                </span>
              </div>

              <div className="flex flex-col gap-2">
                {workspace.docs.map((doc) => {
                  const isSelected = doc.id === activeDoc.id;
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedDocId(doc.id)}
                      className={cn(
                        "flex cursor-pointer flex-col gap-1 rounded-lg border p-3.5 text-left transition-colors duration-150",
                        isSelected
                          ? "border-primary/45 bg-[#161522]"
                          : "border-border bg-white/[0.02] hover:bg-white/[0.04]"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-foreground">
                          <FileText
                            className="size-3.5 text-primary"
                            strokeWidth={1.6}
                          />
                          {doc.name}
                        </span>
                        <span className="font-mono text-[10px] text-muted-foreground">
                          {doc.updated}
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {doc.summary}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col justify-between gap-6 bg-[#111216] p-5 lg:p-6">
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <div className="flex flex-col gap-0.5">
                    <h1 className="font-mono text-sm font-medium text-foreground">
                      {activeDoc.name}
                    </h1>
                    <span className="text-xs text-muted-foreground">
                      Voice profile: {workspace.tone} · Updated{" "}
                      {activeDoc.updated}
                    </span>
                  </div>
                  <span className="rounded border border-[#4cc38a]/35 bg-[#4cc38a]/10 px-2 py-0.5 font-mono text-[10px] text-[#4cc38a]">
                    Workspace only
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-foreground/85">
                  {activeDoc.content}
                </p>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-border bg-white/[0.02] px-3.5 py-2.5 text-xs text-muted-foreground">
                <span>
                  Used to ground replies strictly inside{" "}
                  <span className="text-foreground">{workspace.name}</span>.
                </span>
                <Link
                  href={workspacePath(workspace.name, "incoming_threads")}
                  className="inline-flex shrink-0 items-center gap-1 font-medium text-foreground transition-colors hover:text-primary"
                >
                  <span>View threads</span>
                  <ArrowUpRight className="size-3.5" strokeWidth={1.6} />
                </Link>
              </div>
            </div>
          </div>
        ) : null}

        {/* VIEW 3: CALENDAR (60/40 Split) */}
        {activeView === "calendar" ? (
          <div className="animate-pane-enter grid grid-cols-1 lg:grid-cols-[60fr_40fr]">
            <div className="flex flex-col gap-4 border-b border-border bg-[#0b0c0f] p-5 lg:border-r lg:border-b-0 lg:p-6">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-foreground">
                    October 2026
                  </span>
                  <span className="hidden font-mono text-[10px] text-muted-foreground sm:inline">
                    Hover block for exact time
                  </span>
                </div>
                <span className="font-mono text-[10px] tabular-nums text-muted-foreground">
                  {calendarEntries.length} commitments
                </span>
              </div>

              <div className="overflow-x-auto rounded-lg border border-border bg-[#090a0d]">
                <div className="min-w-[460px]">
                  <div className="grid grid-cols-5 border-b border-border bg-card/30">
                    {CALENDAR_DAYS.map((d) => (
                      <div
                        key={d.col}
                        className="flex items-center justify-between border-r border-border px-2.5 py-2 last:border-r-0"
                      >
                        <span className="font-mono text-[10px] text-muted-foreground">
                          {d.day}
                        </span>
                        <span
                          className={cn(
                            "font-mono text-[11px] tabular-nums",
                            d.isToday
                              ? "rounded bg-primary/20 px-1.5 py-0.5 font-medium text-primary"
                              : "text-foreground/80"
                          )}
                        >
                          {d.date}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="relative min-h-[320px] py-3">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 grid grid-cols-5"
                    >
                      {CALENDAR_DAYS.map((d) => (
                        <div
                          key={d.col}
                          className={cn(
                            "border-r border-border/60 last:border-r-0",
                            d.isToday && "bg-primary/[0.025]"
                          )}
                        />
                      ))}
                    </div>

                    <div className="relative flex flex-col gap-2.5 px-1.5">
                      {calendarEntries.map((entry) => {
                        const isSelected = entry.id === activeCalendarEntry?.id;
                        const isExplicit = entry.dueType === "explicit";
                        const isAccepted = acceptedTaskIds.includes(entry.id);

                        return (
                          <div key={entry.id} className="grid grid-cols-5">
                            <button
                              type="button"
                              aria-pressed={isSelected}
                              onMouseEnter={() =>
                                setSelectedCalendarId(entry.id)
                              }
                              onClick={() => setSelectedCalendarId(entry.id)}
                              style={{
                                gridColumn: `${entry.startCol} / ${entry.endCol + 1}`,
                              }}
                              className={cn(
                                "group relative flex h-10 cursor-pointer items-center justify-between gap-2 rounded-md border px-2.5 text-left transition-[border-color,background-color] duration-150",
                                isSelected
                                  ? "border-primary/60 bg-[#191727]"
                                  : isExplicit
                                    ? "border-white/[0.12] bg-[#15161f] hover:border-primary/45 hover:bg-[#191727]"
                                    : "border-border bg-[#111218] hover:border-white/20 hover:bg-[#16171f]"
                              )}
                            >
                              <span
                                aria-hidden="true"
                                className={cn(
                                  "absolute top-1.5 bottom-1.5 left-0.5 w-0.5 rounded-full",
                                  isAccepted
                                    ? "bg-[#4cc38a]"
                                    : isExplicit
                                      ? "bg-primary"
                                      : "bg-muted-foreground/50"
                                )}
                              />

                              <span className="truncate pl-1.5 text-[11px] font-medium text-foreground">
                                {entry.sender}
                                <span className="font-normal text-muted-foreground">
                                  {" "}
                                  ·{" "}
                                </span>
                                <span>{entry.keywords}</span>
                              </span>

                              <span
                                className={cn(
                                  "shrink-0 rounded border px-1.5 py-0.5 font-mono text-[10px] tabular-nums transition-opacity duration-150",
                                  isSelected
                                    ? "border-primary/40 bg-primary/15 text-primary opacity-100"
                                    : "border-white/10 bg-[#0b0c0f] text-foreground/90 opacity-0 group-hover:opacity-100"
                                )}
                              >
                                {entry.exactTime}
                              </span>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {activeCalendarEntry ? (
              <div className="flex flex-col justify-between gap-6 bg-[#111216] p-5 lg:p-6">
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1 border-b border-border pb-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-primary">
                        <Clock className="size-3" strokeWidth={1.6} />
                        {activeCalendarEntry.exactTime}
                      </span>
                      <span className="rounded border border-border bg-white/[0.02] px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                        {activeCalendarEntry.dueType === "explicit"
                          ? "Explicit"
                          : "From thread"}
                      </span>
                    </div>
                    <h2 className="text-sm font-medium text-foreground">
                      {activeCalendarEntry.title}
                    </h2>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    <div className="flex flex-col gap-0.5 rounded-lg border border-border bg-[#0b0c0f] p-3">
                      <span className="font-mono text-[10px] text-muted-foreground">
                        Source conversation
                      </span>
                      <span className="text-xs font-medium text-foreground">
                        {activeCalendarEntry.sender} ·{" "}
                        {activeCalendarEntry.threadTitle}
                      </span>
                    </div>
                    <div className="flex flex-col gap-0.5 rounded-lg border border-border bg-[#0b0c0f] p-3">
                      <span className="font-mono text-[10px] text-muted-foreground">
                        Workspace context
                      </span>
                      <span className="font-mono text-xs text-foreground">
                        {activeCalendarEntry.vaultDoc}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {activeCalendarEntry.vaultExcerpt}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-border pt-3 text-xs">
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {CALENDAR_DAYS[activeCalendarEntry.startCol - 1]?.day} →{" "}
                    {CALENDAR_DAYS[activeCalendarEntry.endCol - 1]?.day}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const targetThread = workspace.threads.find(
                        (t) => t.id === activeCalendarEntry.threadId
                      );
                      if (targetThread) handleSelectThread(targetThread);
                      router.push(
                        workspacePath(workspace.name, "incoming_threads")
                      );
                    }}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 font-medium text-foreground transition-colors hover:text-primary"
                  >
                    <span>Open thread</span>
                    <ArrowUpRight className="size-3.5" strokeWidth={1.6} />
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}

        {/* VIEW 4: TO-DO (56/44 Split) */}
        {activeView === "todo" ? (
          <div className="animate-pane-enter grid grid-cols-1 lg:grid-cols-[56fr_44fr]">
            <div className="flex flex-col gap-4 border-b border-border bg-[#0b0c0f] p-5 lg:border-r lg:border-b-0 lg:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-foreground">
                    To-do
                  </span>
                  <span className="font-mono text-[10px] tabular-nums text-muted-foreground">
                    {doneTodoCount}/{calendarEntries.length} done
                  </span>
                </div>

                <div
                  role="group"
                  aria-label="Filter tasks"
                  className="flex items-center gap-1 rounded-md border border-border bg-[#090a0d] p-0.5"
                >
                  {(
                    [
                      { id: "all", label: "All" },
                      { id: "open", label: "Open" },
                      { id: "done", label: "Done" },
                    ] as const
                  ).map((opt) => {
                    const isActive = todoFilter === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => setTodoFilter(opt.id)}
                        className={cn(
                          "cursor-pointer rounded px-2 py-0.5 text-[11px] font-medium transition-colors duration-150",
                          isActive
                            ? "bg-white/[0.09] text-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                {visibleTodoEntries.length === 0 ? (
                  <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-12 text-center text-xs text-muted-foreground">
                    <span>No tasks in this view.</span>
                  </div>
                ) : (
                  visibleTodoEntries.map((entry) => {
                    const isDone = completedTaskIds.includes(entry.id);
                    const isSelected = entry.id === activeTodoEntry?.id;
                    return (
                      <div
                        key={entry.id}
                        onClick={() => setSelectedTodoId(entry.id)}
                        className={cn(
                          "flex cursor-pointer items-center justify-between gap-3 rounded-lg border px-3.5 py-3 transition-colors duration-150",
                          isSelected
                            ? "border-primary/45 bg-[#161522]"
                            : "border-border bg-[#101116] hover:border-white/15"
                        )}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <button
                            type="button"
                            aria-label={
                              isDone ? "Mark task open" : "Mark task complete"
                            }
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleCompleteTask(entry.id);
                            }}
                            className="shrink-0 cursor-pointer text-muted-foreground transition-colors hover:text-primary"
                          >
                            {isDone ? (
                              <CheckCircle2
                                className="size-4 text-[#4cc38a]"
                                strokeWidth={1.75}
                              />
                            ) : (
                              <Circle className="size-4" strokeWidth={1.5} />
                            )}
                          </button>
                          <div className="flex min-w-0 flex-col">
                            <span
                              className={cn(
                                "truncate text-xs font-medium",
                                isDone
                                  ? "text-muted-foreground line-through"
                                  : "text-foreground"
                              )}
                            >
                              {entry.title}
                            </span>
                            <span className="truncate font-mono text-[10px] text-muted-foreground">
                              {entry.sender} · {entry.exactTime}
                            </span>
                          </div>
                        </div>

                        <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                          {entry.due}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {activeTodoEntry ? (
              <div className="flex flex-col justify-between gap-6 bg-[#111216] p-5 lg:p-6">
                <div className="flex flex-col gap-4">
                  <div className="flex items-start justify-between gap-3 border-b border-border pb-3">
                    <div className="flex flex-col gap-1">
                      <span className="font-mono text-[10px] text-primary">
                        {activeTodoEntry.exactTime}
                      </span>
                      <h2 className="text-sm font-medium text-foreground">
                        {activeTodoEntry.title}
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        handleToggleCompleteTask(activeTodoEntry.id)
                      }
                      className={cn(
                        "inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors duration-150",
                        completedTaskIds.includes(activeTodoEntry.id)
                          ? "border-[#4cc38a]/40 bg-[#4cc38a]/15 text-[#4cc38a]"
                          : "border-border bg-secondary/70 text-foreground hover:bg-secondary"
                      )}
                    >
                      <Check className="size-3" strokeWidth={2} />
                      <span>
                        {completedTaskIds.includes(activeTodoEntry.id)
                          ? "Done"
                          : "Mark done"}
                      </span>
                    </button>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    <div className="flex flex-col gap-0.5 rounded-lg border border-border bg-[#0b0c0f] p-3">
                      <span className="font-mono text-[10px] text-muted-foreground">
                        Source thread
                      </span>
                      <span className="text-xs font-medium text-foreground">
                        {activeTodoEntry.sender} · {activeTodoEntry.threadTitle}
                      </span>
                    </div>
                    <div className="flex flex-col gap-0.5 rounded-lg border border-border bg-[#0b0c0f] p-3">
                      <span className="font-mono text-[10px] text-muted-foreground">
                        Linked Brain Vault doc
                      </span>
                      <span className="font-mono text-xs text-foreground">
                        {activeTodoEntry.vaultDoc}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {activeTodoEntry.vaultExcerpt}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-border pt-3 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground">
                    <SourceChannelIcon
                      type={activeTodoEntry.sourceChannel.type}
                      className="size-3"
                    />
                    {activeTodoEntry.sourceChannel.label}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const targetThread = workspace.threads.find(
                        (t) => t.id === activeTodoEntry.threadId
                      );
                      if (targetThread) handleSelectThread(targetThread);
                      router.push(
                        workspacePath(workspace.name, "incoming_threads")
                      );
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 font-medium text-foreground transition-colors hover:text-primary"
                  >
                    <span>Open thread</span>
                    <ArrowUpRight className="size-3.5" strokeWidth={1.6} />
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
