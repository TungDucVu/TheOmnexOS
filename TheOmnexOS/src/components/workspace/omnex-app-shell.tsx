"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Archive,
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
  Pencil,
  Plus,
  RotateCw,
  ScanText,
  Search,
  Settings,
  Trash2,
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
  DraftComposer,
  type ComposerTone,
} from "@/components/workspace/draft-composer";
import { GhostTaskCard } from "@/components/workspace/ghost-task-card";
import {
  ManualCaptureDialog,
  type ManualCaptureSubmitPayload,
} from "@/components/workspace/manual-capture-dialog";
import { ResizeHandle } from "@/components/workspace/resize-handle";
import {
  WorkspaceCommandDialog,
  type CommandSearchItem,
} from "@/components/workspace/workspace-command-dialog";
import {
  WorkspaceSettingsDialog,
  type WorkspaceAiBehavior,
} from "@/components/workspace/workspace-settings-dialog";
import {
  buildManagedTaskFromPreview,
  clearDraftStreamTimer,
  createClientId,
  DISMISS_REASON_LABELS,
  extractGhostTasksDeterministic,
  findDuplicateTask,
  formatShortTimestamp,
  reconcileReanalyzedTasks,
  startDraftStreamTimer,
  type ActivityLogEntry,
  type DeadlineCertainty,
  type DismissReason,
  type ManagedGhostTask,
  type ManualCaptureContentType,
  type ManualCaptureThread,
} from "@/lib/workspace-trust";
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

const DEFAULT_RAIL_WIDTH = 216;
const MIN_RAIL_WIDTH = 180;
const MAX_RAIL_WIDTH = 340;

const DEFAULT_SPLIT_PCT: Record<OmnexAppView, number> = {
  threads: 45,
  vault: 45,
  calendar: 60,
  todo: 56,
};

const PANEL_LAYOUT_STORAGE_KEY = "omnex_panel_layout_v1";

type TodoFilter = "all" | "open" | "done";
type ThreadFilter = "all" | "unread" | "with_tasks";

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
  const slugLower = slugifyWorkspaceName(ws.name);
  const bySlug =
    PREVIEW_APP_WORKSPACES.find(
      (p) => slugifyWorkspaceName(p.name) === slugLower
    ) ??
    (slugLower.includes("personal")
      ? PREVIEW_APP_WORKSPACES[1]
      : slugLower.includes("company")
        ? PREVIEW_APP_WORKSPACES[0]
        : undefined);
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
  routePrefix?: string;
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
  routePrefix = "",
}: OmnexAppShellProps) {
  const router = useRouter();
  const buildWorkspacePath = (
    name: string,
    section: WorkspaceRouteSection = "workspace"
  ) => workspacePath(name, section, routePrefix);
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
  const [composerTone, setComposerTone] = useState<ComposerTone>("professional");
  const [draftText, setDraftText] = useState<string>(
    workspace.threads[0].roughDraft
  );
  const [draftReadyByThread, setDraftReadyByThread] = useState<
    Record<string, boolean>
  >({});
  const [draftError, setDraftError] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState<boolean>(false);

  // Milestone 4: Collapsible Ghost Tasks section
  const [ghostTasksCollapsed, setGhostTasksCollapsed] = useState(false);

  // Milestone 5: Inbox Management (per-workspace search, filter, resolve, archive)
  const [threadSearch, setThreadSearch] = useState("");
  const [threadFilter, setThreadFilter] = useState<ThreadFilter>("all");
  const [showArchivedThreads, setShowArchivedThreads] = useState(false);
  const [resolvedThreadIdsByWs, setResolvedThreadIdsByWs] = useState<
    Record<string, string[]>
  >({});
  const [archivedThreadIdsByWs, setArchivedThreadIdsByWs] = useState<
    Record<string, string[]>
  >({});

  // Milestone 6: Command Search (Cmd+K) & Workspace Settings
  const [commandOpen, setCommandOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [aiBehaviorByWs, setAiBehaviorByWs] = useState<
    Record<string, WorkspaceAiBehavior>
  >({});

  // Milestone 1 & 2: Strictly per-workspace isolated state (never leaks across dev-personal / dev-company)
  const [manualCapturesByWs, setManualCapturesByWs] = useState<
    Record<string, ManualCaptureThread[]>
  >({});
  const [deletedSourceIdsByWs, setDeletedSourceIdsByWs] = useState<
    Record<string, string[]>
  >({});
  const [managedTasksByWs, setManagedTasksByWs] = useState<
    Record<string, ManagedGhostTask[]>
  >(() => {
    const initial: Record<string, ManagedGhostTask[]> = {};
    for (const ws of hydratedWorkspaces) {
      initial[ws.id] = ws.threads.flatMap((thread) =>
        thread.tasks.map((task) =>
          buildManagedTaskFromPreview(task, ws.id, thread)
        )
      );
    }
    return initial;
  });
  const [activityByWs, setActivityByWs] = useState<
    Record<string, ActivityLogEntry[]>
  >({});
  const [showDismissedTasks, setShowDismissedTasks] = useState(false);

  // Manual Capture dialog state + idempotency lock
  const [captureDialogOpen, setCaptureDialogOpen] = useState(false);
  const [captureError, setCaptureError] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [editingCapture, setEditingCapture] = useState<{
    sourceId: string;
    contentType: ManualCaptureContentType;
    sourceTitle: string;
    rawText: string;
  } | null>(null);
  const captureLockRef = useRef(false);

  // Resizable panels state (persisted in localStorage)
  const [railWidth, setRailWidth] = useState<number>(DEFAULT_RAIL_WIDTH);
  const [splitPct, setSplitPct] =
    useState<Record<OmnexAppView, number>>(DEFAULT_SPLIT_PCT);
  const [layoutHydrated, setLayoutHydrated] = useState(false);

  const highlightRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const splitContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const raw = localStorage.getItem(PANEL_LAYOUT_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as {
            railWidth?: number;
            splitPct?: Partial<Record<OmnexAppView, number>>;
          };
          if (typeof parsed.railWidth === "number") {
            setRailWidth(
              Math.max(
                MIN_RAIL_WIDTH,
                Math.min(MAX_RAIL_WIDTH, Math.round(parsed.railWidth))
              )
            );
          }
          if (parsed.splitPct) {
            setSplitPct((prev) => ({
              threads: clampPct(parsed.splitPct?.threads ?? prev.threads),
              vault: clampPct(parsed.splitPct?.vault ?? prev.vault),
              calendar: clampPct(parsed.splitPct?.calendar ?? prev.calendar),
              todo: clampPct(parsed.splitPct?.todo ?? prev.todo),
            }));
          }
        }
      } catch {
        // Ignore storage errors
      }
      setLayoutHydrated(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!layoutHydrated) return;
    try {
      localStorage.setItem(
        PANEL_LAYOUT_STORAGE_KEY,
        JSON.stringify({ railWidth, splitPct })
      );
    } catch {
      // Ignore storage errors
    }
  }, [layoutHydrated, railWidth, splitPct]);

  function clampPct(val: number): number {
    return Math.max(28, Math.min(72, Math.round(val * 10) / 10));
  }

  function handleInnerSplitDelta(deltaPx: number) {
    const container = splitContainerRef.current;
    if (!container) return;
    const width = container.getBoundingClientRect().width;
    if (width <= 0) return;
    const deltaPct = (deltaPx / width) * 100;
    setSplitPct((prev) => ({
      ...prev,
      [activeView]: clampPct(prev[activeView] + deltaPct),
    }));
  }

  function handleResetInnerSplit() {
    setSplitPct((prev) => ({
      ...prev,
      [activeView]: DEFAULT_SPLIT_PCT[activeView],
    }));
  }

  const deletedSourceIds = deletedSourceIdsByWs[workspace.id] ?? [];
  const resolvedThreadIds = resolvedThreadIdsByWs[workspace.id] ?? [];
  const archivedThreadIds = archivedThreadIdsByWs[workspace.id] ?? [];
  const manualCaptures = manualCapturesByWs[workspace.id] ?? [];
  const allThreads: PreviewThread[] = [
    ...manualCaptures,
    ...workspace.threads,
  ].filter((t) => !deletedSourceIds.includes(t.id));

  const workspaceManagedTasks: ManagedGhostTask[] = useMemo(() => {
    const existing = managedTasksByWs[workspace.id];
    if (existing) return existing;
    return workspace.threads.flatMap((thread) =>
      thread.tasks.map((task) =>
        buildManagedTaskFromPreview(task, workspace.id, thread)
      )
    );
  }, [managedTasksByWs, workspace]);

  const filteredThreads = allThreads.filter((thread) => {
    const isArchived = archivedThreadIds.includes(thread.id);
    if (showArchivedThreads ? !isArchived : isArchived) return false;

    if (threadFilter === "unread" && !thread.unread) return false;
    if (threadFilter === "with_tasks") {
      const hasTasks = workspaceManagedTasks.some(
        (t) => t.sourceId === thread.id && t.status !== "dismissed"
      );
      if (!hasTasks) return false;
    }

    const q = threadSearch.trim().toLowerCase();
    if (q) {
      const hay =
        `${thread.title} ${thread.sender} ${thread.body} ${thread.sourceChannel.label}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const activeThread: PreviewThread =
    filteredThreads.find((t) => t.id === selectedThreadId) ??
    allThreads.find((t) => t.id === selectedThreadId) ??
    filteredThreads[0] ??
    allThreads[0] ??
    workspace.threads[0];

  const isActiveThreadResolved = resolvedThreadIds.includes(activeThread.id);
  const isActiveThreadArchived = archivedThreadIds.includes(activeThread.id);
  const activeDraftReady = Boolean(draftReadyByThread[activeThread.id]);
  const activeAiBehavior: WorkspaceAiBehavior =
    aiBehaviorByWs[workspace.id] ?? "proactive";
  const isCompanyBrain = workspace.name.toLowerCase().includes("company") ||
    workspace.name.toLowerCase().includes("agency");

  const activeManualCapture: ManualCaptureThread | null =
    manualCaptures.find((m) => m.id === activeThread.id) ?? null;

  const activeThreadTasks = workspaceManagedTasks.filter(
    (t) => t.sourceId === activeThread.id
  );
  const visibleThreadTasks = showDismissedTasks
    ? activeThreadTasks
    : activeThreadTasks.filter((t) => t.status !== "dismissed");
  const pendingThreadTaskCount = activeThreadTasks.filter(
    (t) => t.status === "pending"
  ).length;
  const dismissedThreadTaskCount = activeThreadTasks.filter(
    (t) => t.status === "dismissed"
  ).length;

  const activeThreadActivity = (activityByWs[workspace.id] ?? [])
    .filter((entry) => entry.sourceId === activeThread.id)
    .slice(0, 4);

  const activeDoc =
    workspace.docs.find((d) => d.id === selectedDocId) ?? workspace.docs[0];

  // To-do entries: all accepted + baseline non-dismissed tasks in active workspace (survives source deletion)
  const allWorkspaceEntries = workspaceManagedTasks
    .filter((t) => t.status !== "dismissed")
    .map((task) => {
      const sourceThread = allThreads.find((th) => th.id === task.sourceId);
      return {
        id: task.id,
        title: task.title,
        due: task.due ?? "No deadline",
        dueType:
          task.deadlineCertainty === "explicit_datetime"
            ? ("explicit" as const)
            : ("relative" as const),
        deadlineCertainty: task.deadlineCertainty,
        addedToCalendar: Boolean(task.addedToCalendar),
        status: task.status,
        sourcePhrase: task.sourcePhrase,
        sender: task.provenance.sourceDeleted
          ? "Deleted capture"
          : (sourceThread?.sender ?? task.provenance.sourceSender),
        time: sourceThread?.time ?? "saved",
        sourceChannel: sourceThread?.sourceChannel ?? {
          type: "notes" as const,
          label: task.provenance.sourceDeleted
            ? `From deleted capture · ${task.provenance.sourceTitle}`
            : task.provenance.sourceChannelLabel,
        },
        threadId: task.sourceId,
        threadTitle: task.provenance.sourceTitle,
        sourceDeleted: Boolean(task.provenance.sourceDeleted),
        vaultDoc: sourceThread?.vaultDoc ?? activeDoc.name,
        vaultExcerpt: sourceThread?.vaultExcerpt ?? activeDoc.summary,
        startCol: task.calendar.startCol,
        endCol: task.calendar.endCol,
        keywords: task.calendar.keywords,
        exactTime: task.calendar.exactTime,
      };
    });

  // Calendar ONLY plots tasks with explicit confirmed datetime or explicitly added to calendar
  const calendarEntries = allWorkspaceEntries.filter(
    (entry) =>
      entry.deadlineCertainty === "explicit_datetime" || entry.addedToCalendar
  );

  const activeCalendarEntry =
    calendarEntries.find((entry) => entry.id === selectedCalendarId) ??
    calendarEntries[0] ??
    allWorkspaceEntries[0];

  const visibleTodoEntries = allWorkspaceEntries.filter((entry) => {
    const isDone = completedTaskIds.includes(entry.id);
    if (todoFilter === "open") return !isDone;
    if (todoFilter === "done") return isDone;
    return true;
  });

  const activeTodoEntry =
    visibleTodoEntries.find((entry) => entry.id === selectedTodoId) ??
    visibleTodoEntries[0] ??
    allWorkspaceEntries[0];

  const openTodoCount = allWorkspaceEntries.filter(
    (entry) => !completedTaskIds.includes(entry.id)
  ).length;
  const doneTodoCount = allWorkspaceEntries.length - openTodoCount;

  const bodySegments = buildHighlightedSegments(
    activeThread.body,
    activeThreadTasks
      .filter((t) => t.status !== "dismissed")
      .map((t) => ({
        id: t.id,
        title: t.title,
        due: t.due ?? "",
        dueType:
          t.deadlineCertainty === "explicit_datetime"
            ? ("explicit" as const)
            : ("relative" as const),
        priority: t.priority,
        sourcePhrase: t.sourcePhrase,
        calendar: t.calendar,
      }))
  );

  function clearStream() {
    clearDraftStreamTimer();
    setIsStreaming(false);
  }

  function handleSelectThread(nextThread: PreviewThread) {
    clearStream();
    setSelectedThreadId(nextThread.id);
    setLinkedTaskId(null);
    setDraftError(null);
    setDraftText(nextThread.roughDraft);

    const matchingDoc = workspace.docs.find(
      (doc) => doc.name === nextThread.vaultDoc
    );
    if (matchingDoc) {
      setSelectedDocId(matchingDoc.id);
    }
  }

  function handleToggleResolveThread(threadId: string) {
    const alreadyResolved = resolvedThreadIds.includes(threadId);
    setResolvedThreadIdsByWs((prev) => {
      const current = prev[workspace.id] ?? [];
      return {
        ...prev,
        [workspace.id]: alreadyResolved
          ? current.filter((id) => id !== threadId)
          : [...current, threadId],
      };
    });
    logActivity(
      threadId,
      alreadyResolved ? "Thread reopened" : "Thread marked as resolved"
    );
    toast.success(alreadyResolved ? "Thread reopened" : "Marked as resolved");
  }

  function handleToggleArchiveThread(threadId: string) {
    const alreadyArchived = archivedThreadIds.includes(threadId);
    setArchivedThreadIdsByWs((prev) => {
      const current = prev[workspace.id] ?? [];
      return {
        ...prev,
        [workspace.id]: alreadyArchived
          ? current.filter((id) => id !== threadId)
          : [...current, threadId],
      };
    });
    logActivity(
      threadId,
      alreadyArchived ? "Thread unarchived" : "Thread archived"
    );

    if (!alreadyArchived) {
      toast("Thread archived", {
        duration: 4000,
        action: {
          label: "Undo",
          onClick: () => {
            setArchivedThreadIdsByWs((prev) => ({
              ...prev,
              [workspace.id]: (prev[workspace.id] ?? []).filter(
                (id) => id !== threadId
              ),
            }));
            logActivity(threadId, "Thread archive undone");
          },
        },
      });
    } else {
      toast.success("Thread restored to inbox");
    }
  }

  async function handleRegenerateDraft(
    instruction: string,
    overrideTone?: ComposerTone
  ) {
    clearStream();
    const targetTone = overrideTone ?? composerTone;
    setDraftError(null);
    setDraftReadyByThread((prev) => ({ ...prev, [activeThread.id]: false }));
    setIsStreaming(true);

    const commitments = activeThreadTasks
      .filter((t) => t.status !== "dismissed")
      .map((t) => `${t.title}${t.due ? ` (${t.due})` : ""}`);

    const useLiveAi = Boolean(supabaseConfigured && geminiConfigured);

    if (useLiveAi) {
      try {
        const res = await fetch("/api/ai/draft", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            workspaceId: workspace.id,
            instruction:
              instruction ||
              `Write a ${targetTone} reply grounded in this workspace's Brain Vault.`,
            tone: targetTone,
            threadContext: `${activeThread.title}\nFrom: ${activeThread.sender}\n${activeThread.body}`,
            userEdits: draftText.trim() ? draftText : undefined,
            commitments,
          }),
        });
        if (!res.ok || !res.body) {
          const err = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(err.error ?? "Draft generation failed");
        }
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let nextText = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          nextText += decoder.decode(value, { stream: true });
          setDraftText(nextText);
        }
        setIsStreaming(false);
        logActivity(
          activeThread.id,
          `Draft regenerated (${targetTone}${instruction ? ` · "${instruction}"` : ""})`
        );
        return;
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "Draft generation failed";
        setDraftError(msg);
        setIsStreaming(false);
        return;
      }
    }

    // Honest deterministic preview fallback preserving thread context, vault refs, commitments & instruction
    const voiceKey: DraftVoice =
      targetTone === "friendly"
        ? "warm"
        : targetTone === "concise"
          ? "executive"
          : "direct";
    let baseDraft = activeThread.voiceDrafts[voiceKey];

    if (instruction) {
      const lower = instruction.toLowerCase();
      if (lower.includes("short") || lower.includes("brief")) {
        baseDraft = baseDraft.split(/(?<=[.!?])\s+/).slice(0, 2).join(" ");
      } else {
        baseDraft = `${baseDraft}\n\nNote: ${instruction}`;
      }
    }

    let cursor = 0;
    startDraftStreamTimer(() => {
      cursor = Math.min(cursor + 8, baseDraft.length);
      setDraftText(baseDraft.slice(0, cursor));
      if (cursor >= baseDraft.length) {
        setIsStreaming(false);
        logActivity(
          activeThread.id,
          `Draft updated (${targetTone} preview${instruction ? ` · "${instruction}"` : ""})`
        );
        return true;
      }
      return false;
    }, 14);
  }

  function handleMarkDraftReady() {
    const nextReady = !activeDraftReady;
    setDraftReadyByThread((prev) => ({
      ...prev,
      [activeThread.id]: nextReady,
    }));
    logActivity(
      activeThread.id,
      nextReady ? "Draft marked ready" : "Draft returned to editing"
    );
    toast.success(nextReady ? "Draft marked ready" : "Draft unlocked");
  }

  function logActivity(sourceId: string, text: string) {
    const entry: ActivityLogEntry = {
      id: createClientId("act"),
      workspaceId: workspace.id,
      sourceId,
      text,
      timestamp: formatShortTimestamp(),
    };
    setActivityByWs((prev) => ({
      ...prev,
      [workspace.id]: [entry, ...(prev[workspace.id] ?? [])].slice(0, 40),
    }));
  }

  function updateWorkspaceTasks(
    updater: (tasks: ManagedGhostTask[]) => ManagedGhostTask[]
  ) {
    setManagedTasksByWs((prev) => {
      const current = prev[workspace.id] ?? workspaceManagedTasks;
      return {
        ...prev,
        [workspace.id]: updater(current),
      };
    });
  }

  function markManualCaptureCompletedIfReviewed(
    sourceId: string,
    nextTasks: ManagedGhostTask[]
  ) {
    const forSource = nextTasks.filter((t) => t.sourceId === sourceId);
    const hasPending = forSource.some((t) => t.status === "pending");
    setManualCapturesByWs((prev) => {
      const list = prev[workspace.id];
      if (!list) return prev;
      return {
        ...prev,
        [workspace.id]: list.map((item) =>
          item.id === sourceId && item.lifecycleState !== "failed"
            ? {
              ...item,
              lifecycleState:
                forSource.length > 0 && !hasPending ? "completed" : "reviewed",
            }
            : item
        ),
      };
    });
  }

  async function handleAcceptGhostTask(taskId: string) {
    const target = workspaceManagedTasks.find((t) => t.id === taskId);
    if (!target || target.status === "accepted") return;

    const nowLabel = formatShortTimestamp();
    let updatedAll: ManagedGhostTask[] = [];
    updateWorkspaceTasks((list) => {
      updatedAll = list.map((t) =>
        t.id === taskId
          ? {
            ...t,
            status: "accepted" as const,
            acceptedAt: nowLabel,
            dismissReason: undefined,
            dismissedAt: undefined,
          }
          : t
      );
      return updatedAll;
    });
    markManualCaptureCompletedIfReviewed(target.sourceId, updatedAll);
    logActivity(target.sourceId, `Ghost Task accepted: "${target.title}"`);
    toast.success("Added to To-do");

    // Persist to Supabase when authenticated (never silently fabricates a calendar event)
    if (supabaseConfigured && userEmail) {
      try {
        await fetch("/api/tasks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            workspaceId: workspace.id,
            title: target.title,
            dueDate: target.due,
            priority: target.priority,
            sourceSnippet: target.sourcePhrase,
            isAiSuggested: true,
          }),
        });
      } catch {
        // Non-blocking fallback
      }
    }
  }

  function handleAddToCalendar(taskId: string) {
    const target = workspaceManagedTasks.find((t) => t.id === taskId);
    if (!target) return;
    updateWorkspaceTasks((list) =>
      list.map((t) =>
        t.id === taskId ? { ...t, addedToCalendar: true } : t
      )
    );
    logActivity(target.sourceId, `Added to Calendar: "${target.title}"`);
    toast.success("Scheduled on Calendar");
  }

  function handleSaveEditedGhostTask(
    taskId: string,
    patch: {
      title: string;
      due: string | null;
      deadlineCertainty: DeadlineCertainty;
      priority: "high" | "medium" | "low";
    },
    acceptAfterSave: boolean
  ) {
    const target = workspaceManagedTasks.find((t) => t.id === taskId);
    if (!target) return;
    const nowLabel = formatShortTimestamp();
    let updatedAll: ManagedGhostTask[] = [];
    updateWorkspaceTasks((list) => {
      updatedAll = list.map((t) =>
        t.id === taskId
          ? {
            ...t,
            title: patch.title,
            due: patch.due,
            deadlineCertainty: patch.deadlineCertainty,
            priority: patch.priority,
            userEdited: true,
            status: acceptAfterSave ? ("accepted" as const) : t.status,
            acceptedAt: acceptAfterSave ? nowLabel : t.acceptedAt,
            calendar: {
              ...t.calendar,
              keywords: patch.title.slice(0, 20),
              exactTime: patch.due ?? t.calendar.exactTime,
            },
          }
          : t
      );
      return updatedAll;
    });
    markManualCaptureCompletedIfReviewed(target.sourceId, updatedAll);
    logActivity(
      target.sourceId,
      acceptAfterSave
        ? `Ghost Task edited & accepted: "${patch.title}"`
        : `Ghost Task edited: "${patch.title}"`
    );
    toast.success(acceptAfterSave ? "Saved and added to To-do" : "Task updated");
  }

  function handleDismissGhostTask(taskId: string, reason: DismissReason) {
    const target = workspaceManagedTasks.find((t) => t.id === taskId);
    if (!target) return;
    const nowLabel = formatShortTimestamp();
    let updatedAll: ManagedGhostTask[] = [];
    updateWorkspaceTasks((list) => {
      updatedAll = list.map((t) =>
        t.id === taskId
          ? {
            ...t,
            status: "dismissed" as const,
            dismissReason: reason,
            dismissedAt: nowLabel,
          }
          : t
      );
      return updatedAll;
    });
    markManualCaptureCompletedIfReviewed(target.sourceId, updatedAll);
    logActivity(
      target.sourceId,
      `Ghost Task dismissed (${DISMISS_REASON_LABELS[reason]})`
    );

    // 4-second Undo toast restoring state cleanly to pending; dismissal record remains stored after timeout
    toast(`Dismissed · ${DISMISS_REASON_LABELS[reason]}`, {
      duration: 4000,
      action: {
        label: "Undo",
        onClick: () => handleRestoreGhostTask(taskId),
      },
    });
  }

  function handleRestoreGhostTask(taskId: string) {
    const target = workspaceManagedTasks.find((t) => t.id === taskId);
    if (!target) return;
    let updatedAll: ManagedGhostTask[] = [];
    updateWorkspaceTasks((list) => {
      updatedAll = list.map((t) =>
        t.id === taskId
          ? {
            ...t,
            status: "pending" as const,
            dismissReason: undefined,
            dismissedAt: undefined,
          }
          : t
      );
      return updatedAll;
    });
    markManualCaptureCompletedIfReviewed(target.sourceId, updatedAll);
    logActivity(target.sourceId, `Ghost Task restored: "${target.title}"`);
  }

  async function runExtractionForCapture(params: {
    sourceId: string;
    contentType: ManualCaptureContentType;
    sourceTitle: string;
    rawText: string;
    isReanalysis: boolean;
  }) {
    const { sourceId, contentType, sourceTitle, rawText, isReanalysis } = params;
    const typeLabel =
      contentType === "meeting_notes"
        ? "Meeting notes"
        : contentType.charAt(0).toUpperCase() + contentType.slice(1);
    const channelLabel = `Manual · ${typeLabel}`;
    const useLiveAi = Boolean(supabaseConfigured && geminiConfigured);

    let extractedTasks: ManagedGhostTask[] = [];
    let extractionMode: "live_ai" | "preview_deterministic" =
      "preview_deterministic";

    if (useLiveAi) {
      const res = await fetch("/api/ai/extract-tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspaceId: workspace.id,
          rawText,
          contentType,
          sourceTitle,
        }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error ?? "Extraction service failed");
      }
      const data = (await res.json()) as {
        tasks?: Array<{
          title: string;
          owner?: string | null;
          dueDate?: string | null;
          deadlineCertainty?: DeadlineCertainty;
          confidence?: "high" | "medium" | "needs_review";
          confidenceReason?: string;
          priority?: "high" | "medium" | "low";
          sourceSnippet: string;
        }>;
      };
      extractionMode = "live_ai";
      extractedTasks = (data.tasks ?? []).map((item, idx) => ({
        id: `mc-ai-${sourceId}-${idx + 1}`,
        workspaceId: workspace.id,
        sourceId,
        title: item.title,
        owner: item.owner ?? null,
        due: item.dueDate ?? null,
        deadlineCertainty: item.deadlineCertainty ?? (item.dueDate ? "ambiguous" : "none"),
        taskConfidence: item.confidence ?? "medium",
        confidenceReason:
          item.confidenceReason ??
          "Detected commitment in captured source text.",
        priority: item.priority ?? "medium",
        sourcePhrase: item.sourceSnippet,
        status: "pending",
        addedToCalendar: false,
        calendar: {
          startCol: 2,
          endCol: 4,
          keywords: item.title.slice(0, 20),
          exactTime: item.dueDate ?? "Unconfirmed",
        },
        provenance: {
          sourceId,
          sourceTitle,
          sourceSender: "Manual Capture",
          sourceChannelLabel: channelLabel,
          sourcePhrase: item.sourceSnippet,
        },
      }));
    } else {
      // Honest deterministic preview analyzer (never presented as live AI)
      await new Promise((resolve) => setTimeout(resolve, 260));
      extractedTasks = extractGhostTasksDeterministic({
        rawText,
        workspaceId: workspace.id,
        sourceId,
        sourceTitle,
        sourceSender: "Manual Capture",
        sourceChannelLabel: channelLabel,
      });
    }

    const outcome =
      extractedTasks.length > 0 ? "completed_with_tasks" : "completed_no_tasks";

    // Reconcile on re-analysis so accepted, edited, and dismissed tasks are never clobbered
    let addedCount = extractedTasks.length;
    updateWorkspaceTasks((allTasks) => {
      const otherSourceTasks = allTasks.filter((t) => t.sourceId !== sourceId);
      const existingForSource = allTasks.filter((t) => t.sourceId === sourceId);
      if (isReanalysis && existingForSource.length > 0) {
        const result = reconcileReanalyzedTasks(
          existingForSource,
          extractedTasks
        );
        addedCount = result.addedCount;
        return [...result.reconciled, ...otherSourceTasks];
      }
      return [...extractedTasks, ...otherSourceTasks];
    });

    setManualCapturesByWs((prev) => ({
      ...prev,
      [workspace.id]: (prev[workspace.id] ?? []).map((item) =>
        item.id === sourceId
          ? {
            ...item,
            lifecycleState: "reviewed",
            extractionOutcome: outcome,
            extractionMode,
            extractionError: undefined,
          }
          : item
      ),
    }));

    logActivity(
      sourceId,
      isReanalysis
        ? `Re-analyzed capture (${addedCount} new task${addedCount === 1 ? "" : "s"} reconciled)`
        : outcome === "completed_with_tasks"
          ? `Detected ${extractedTasks.length} Ghost Task${extractedTasks.length === 1 ? "" : "s"} (${extractionMode === "live_ai" ? "Live AI" : "Preview analyzer"})`
          : "Analyzed capture · No Ghost Tasks found"
    );
  }

  async function handleSubmitManualCapture(
    payload: ManualCaptureSubmitPayload
  ) {
    if (captureLockRef.current) return;
    captureLockRef.current = true;
    setIsCapturing(true);
    setCaptureError(null);

    const isReanalysis = Boolean(payload.existingSourceId);
    const sourceId = payload.existingSourceId ?? createClientId("mc");
    const typeLabel =
      payload.contentType === "meeting_notes"
        ? "Meeting notes"
        : payload.contentType.charAt(0).toUpperCase() +
        payload.contentType.slice(1);
    const derivedTitle =
      payload.sourceTitle ||
      `${typeLabel}: ${payload.rawText.slice(0, 42).replace(/\s+/g, " ").trim()}${payload.rawText.length > 42 ? "..." : ""
      }`;
    const channelLabel = `Manual · ${typeLabel}`;

    const captureRecord: ManualCaptureThread = {
      id: sourceId,
      code: "MANUAL",
      title: derivedTitle,
      sender: "Manual Capture",
      initials: "MC",
      time: "just now",
      unread: false,
      sourceChannel: { type: "notes", label: channelLabel },
      body: payload.rawText,
      vaultDoc: activeDoc.name,
      vaultExcerpt: activeDoc.summary,
      tasks: [],
      roughDraft: `Following up on "${derivedTitle}"...`,
      aiDraft: `Following up on "${derivedTitle}" based on ${activeDoc.name}.`,
      voiceDrafts: {
        direct: `Following up on "${derivedTitle}" based on ${activeDoc.name}.`,
        warm: `Thanks for sharing "${derivedTitle}". Here's a quick follow-up grounded in ${activeDoc.name}.`,
        executive: `Summary follow-up for "${derivedTitle}" per ${activeDoc.name}.`,
      },
      activity: [],
      isManualCapture: true,
      contentType: payload.contentType,
      lifecycleState: "processing",
      extractionOutcome: "completed_no_tasks",
      extractionMode:
        supabaseConfigured && geminiConfigured
          ? "live_ai"
          : "preview_deterministic",
      createdAt: formatShortTimestamp(),
    };

    // Save source record immediately in Processing state before running extraction
    setManualCapturesByWs((prev) => {
      const existing = prev[workspace.id] ?? [];
      if (isReanalysis) {
        return {
          ...prev,
          [workspace.id]: existing.map((item) =>
            item.id === sourceId
              ? {
                ...item,
                title: derivedTitle,
                body: payload.rawText,
                contentType: payload.contentType,
                sourceChannel: { type: "notes", label: channelLabel },
                lifecycleState: "processing",
                extractionError: undefined,
              }
              : item
          ),
        };
      }
      return {
        ...prev,
        [workspace.id]: [captureRecord, ...existing],
      };
    });

    try {
      await runExtractionForCapture({
        sourceId,
        contentType: payload.contentType,
        sourceTitle: derivedTitle,
        rawText: payload.rawText,
        isReanalysis,
      });

      setSelectedThreadId(sourceId);
      setLinkedTaskId(null);
      setThreadsDropdownOpen(true);
      setCaptureDialogOpen(false);
      setEditingCapture(null);
      if (activeSection !== "incoming_threads" && activeSection !== "workspace") {
        router.push(buildWorkspacePath(workspace.name, "incoming_threads"));
      }
      toast.success(
        isReanalysis ? "Capture re-analyzed" : "Context captured for review"
      );
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to extract Ghost Tasks";
      setManualCapturesByWs((prev) => ({
        ...prev,
        [workspace.id]: (prev[workspace.id] ?? []).map((item) =>
          item.id === sourceId
            ? {
              ...item,
              lifecycleState: "failed",
              extractionOutcome: "failed",
              extractionError: message,
            }
            : item
        ),
      }));
      setCaptureError(message);
      logActivity(sourceId, `Extraction failed: ${message}`);
    } finally {
      captureLockRef.current = false;
      setIsCapturing(false);
    }
  }

  async function handleRetryManualCapture(capture: ManualCaptureThread) {
    if (captureLockRef.current) return;
    captureLockRef.current = true;
    setIsCapturing(true);
    setManualCapturesByWs((prev) => ({
      ...prev,
      [workspace.id]: (prev[workspace.id] ?? []).map((item) =>
        item.id === capture.id
          ? { ...item, lifecycleState: "processing", extractionError: undefined }
          : item
      ),
    }));
    try {
      await runExtractionForCapture({
        sourceId: capture.id,
        contentType: capture.contentType,
        sourceTitle: capture.title,
        rawText: capture.body,
        isReanalysis: true,
      });
      toast.success("Extraction completed");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to extract Ghost Tasks";
      setManualCapturesByWs((prev) => ({
        ...prev,
        [workspace.id]: (prev[workspace.id] ?? []).map((item) =>
          item.id === capture.id
            ? {
              ...item,
              lifecycleState: "failed",
              extractionOutcome: "failed",
              extractionError: message,
            }
            : item
        ),
      }));
      toast.error(message);
    } finally {
      captureLockRef.current = false;
      setIsCapturing(false);
    }
  }

  /**
   * Requirement #2: Deleting a manual capture NEVER cascade-deletes accepted To-do tasks.
   * Surviving accepted tasks retain minimum provenance metadata (`sourceDeleted: true`).
   */
  function handleDeleteManualCapture(capture: ManualCaptureThread) {
    setDeletedSourceIdsByWs((prev) => ({
      ...prev,
      [workspace.id]: [...(prev[workspace.id] ?? []), capture.id],
    }));
    updateWorkspaceTasks((list) =>
      list
        .filter((t) => !(t.sourceId === capture.id && t.status !== "accepted"))
        .map((t) =>
          t.sourceId === capture.id
            ? {
              ...t,
              provenance: {
                ...t.provenance,
                sourceDeleted: true,
              },
            }
            : t
        )
    );
    const nextFallback = allThreads.find((t) => t.id !== capture.id);
    if (nextFallback) {
      setSelectedThreadId(nextFallback.id);
    }
    toast.success("Capture deleted · Accepted To-do tasks preserved");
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
          router.push(buildWorkspacePath(json.workspace.name, "workspace"));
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
        router.push(buildWorkspacePath(created.name, "workspace"));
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
        count: allThreads.length,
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

  // Global keyboard shortcuts (Cmd/Ctrl+K search, J/K navigate threads, E archive, C copy draft)
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
        return;
      }

      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        target?.isContentEditable ||
        commandOpen ||
        settingsOpen ||
        captureDialogOpen ||
        createOpen
      ) {
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key.toLowerCase();

      if ((key === "j" || key === "k") && filteredThreads.length > 0) {
        e.preventDefault();
        const idx = filteredThreads.findIndex((t) => t.id === activeThread.id);
        const nextIdx =
          key === "j"
            ? (idx + 1) % filteredThreads.length
            : (idx - 1 + filteredThreads.length) % filteredThreads.length;
        handleSelectThread(filteredThreads[nextIdx]);
      } else if (key === "e" && activeView === "threads" && activeThread) {
        e.preventDefault();
        handleToggleArchiveThread(activeThread.id);
      } else if (key === "c" && activeView === "threads" && draftText.trim()) {
        e.preventDefault();
        void navigator.clipboard
          ?.writeText(draftText.trim())
          .then(() => toast.success("Draft copied to clipboard"))
          .catch(() => { });
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  });

  useEffect(() => {
    return () => {
      clearDraftStreamTimer();
    };
  }, []);

  // Global Command Search items across authorized workspaces in this session
  const commandSearchItems: CommandSearchItem[] = [];
  for (const ws of hydratedWorkspaces) {
    const wsManuals = manualCapturesByWs[ws.id] ?? [];
    const wsThreads = [...wsManuals, ...ws.threads];
    for (const th of wsThreads) {
      commandSearchItems.push({
        id: `cmd-th-${ws.id}-${th.id}`,
        kind: "thread",
        title: th.title,
        subtitle: `${th.sourceChannel.label} · ${th.sender}`,
        workspaceId: ws.id,
        workspaceName: ws.name,
        onSelect: () => {
          if (ws.id === workspace.id) {
            handleSelectThread(th);
            if (activeSection !== "incoming_threads") {
              router.push(buildWorkspacePath(ws.name, "incoming_threads"));
            }
          } else {
            router.push(buildWorkspacePath(ws.name, "incoming_threads"));
          }
        },
      });
    }
    for (const doc of ws.docs) {
      commandSearchItems.push({
        id: `cmd-doc-${ws.id}-${doc.id}`,
        kind: "doc",
        title: doc.name,
        subtitle: doc.summary,
        workspaceId: ws.id,
        workspaceName: ws.name,
        onSelect: () => {
          if (ws.id === workspace.id) {
            setSelectedDocId(doc.id);
          }
          router.push(buildWorkspacePath(ws.name, "brain_vault"));
        },
      });
    }
  }

  return (
    <div className="flex min-h-dvh w-full flex-col bg-[#0b0c0f] text-foreground lg:h-dvh lg:overflow-hidden">
      {/* TOP SEALED WORKSPACE DOCK (Exact Hero Interactive App Chrome) */}
      <header className="sticky top-0 z-30 flex shrink-0 items-center justify-between gap-3 border-b border-border bg-[#090a0d] px-4 py-2.5 sm:px-5">
        <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-2.5 overflow-x-auto">
          <Link
            href={buildWorkspacePath(workspace.name, "workspace")}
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
                  href={buildWorkspacePath(ws.name, "workspace")}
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

        <div className="flex shrink-0 items-center gap-2 font-mono text-[11px] text-muted-foreground">
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            aria-label="Search workspaces (Cmd+K)"
            className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-white/[0.02] px-2 text-[11px] text-muted-foreground transition-colors duration-150 hover:border-white/20 hover:text-foreground"
          >
            <Search className="size-3" strokeWidth={1.6} />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden rounded border border-border/80 bg-white/[0.03] px-1 py-px text-[9px] sm:inline">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="Workspace settings"
            title="Workspace settings & AI behavior"
            className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md border border-border bg-white/[0.02] text-muted-foreground transition-colors duration-150 hover:border-white/20 hover:text-foreground"
          >
            <Settings className="size-3.5" strokeWidth={1.6} />
          </button>

          <span className="hidden items-center gap-1.5 pl-1 sm:inline-flex">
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
              href={buildWorkspacePath(workspace.name, item.section)}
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

      {/* 3-PANE OMNEX ARCHITECTURE: Resizable Menu Rail | Main Split Workspace (Independent Scrolling on lg:) */}
      <div
        className="relative grid flex-1 grid-cols-1 lg:min-h-0 lg:grid-cols-[var(--rail-w)_minmax(0,1fr)] lg:overflow-hidden"
        style={{ "--rail-w": `${railWidth}px` } as React.CSSProperties}
      >
        <ResizeHandle
          label="Resize navigation sidebar"
          className="left-[var(--rail-w)]"
          valueNow={railWidth}
          valueMin={MIN_RAIL_WIDTH}
          valueMax={MAX_RAIL_WIDTH}
          onResizeDelta={(dx) =>
            setRailWidth((w) =>
              Math.max(MIN_RAIL_WIDTH, Math.min(MAX_RAIL_WIDTH, Math.round(w + dx)))
            )
          }
          onReset={() => setRailWidth(DEFAULT_RAIL_WIDTH)}
        />
        {/* PANE 1: Slim Left Menu Rail (scrolls independently on lg:) */}
        <aside className="hidden flex-col justify-between border-r border-border bg-[#090a0d] p-3 lg:flex lg:min-h-0 lg:overflow-y-auto">
          <nav
            aria-label="Workspace navigation"
            className="flex flex-col gap-1"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              const isThreadsItem = item.id === "threads";
              const href = buildWorkspacePath(workspace.name, item.section);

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

                  {/* Nested Incoming Threads Dropdown + Milestone 5 Search/Filter Toolbar */}
                  {isThreadsItem && threadsDropdownOpen ? (
                    <div className="ml-3.5 flex flex-col gap-1.5 border-l border-border pl-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCapture(null);
                          setCaptureError(null);
                          setCaptureDialogOpen(true);
                        }}
                        className="flex h-7 cursor-pointer items-center gap-1.5 rounded-md border border-dashed border-primary/35 bg-primary/[0.06] px-2 text-[11px] font-medium text-primary transition-colors duration-150 hover:border-primary/55 hover:bg-primary/12"
                      >
                        <Plus className="size-3 shrink-0" strokeWidth={1.8} />
                        <span>Add context</span>
                      </button>

                      {/* Compact Inbox Search & Filter Toolbar */}
                      <div className="flex flex-col gap-1">
                        <div className="relative flex items-center">
                          <Search
                            className="pointer-events-none absolute left-2 size-3 text-muted-foreground"
                            strokeWidth={1.6}
                          />
                          <input
                            type="search"
                            value={threadSearch}
                            onChange={(e) => setThreadSearch(e.target.value)}
                            placeholder="Filter threads..."
                            aria-label="Filter incoming threads"
                            className="h-6.5 w-full rounded border border-border bg-white/[0.02] pr-2 pl-6 text-[11px] text-foreground placeholder:text-muted-foreground/70 focus:border-white/20 focus:outline-none"
                          />
                        </div>

                        <div className="flex flex-wrap items-center gap-1 font-mono text-[9px]">
                          {(
                            [
                              { id: "all", label: "All" },
                              { id: "unread", label: "Unread" },
                              { id: "with_tasks", label: "Tasks" },
                            ] as const
                          ).map((f) => (
                            <button
                              key={f.id}
                              type="button"
                              onClick={() => {
                                setShowArchivedThreads(false);
                                setThreadFilter(f.id);
                              }}
                              className={cn(
                                "cursor-pointer rounded border px-1.5 py-0.5 transition-colors duration-150",
                                !showArchivedThreads && threadFilter === f.id
                                  ? "border-primary/40 bg-primary/12 text-foreground"
                                  : "border-transparent text-muted-foreground hover:text-foreground"
                              )}
                            >
                              {f.label}
                            </button>
                          ))}
                          {archivedThreadIds.length > 0 ? (
                            <button
                              type="button"
                              onClick={() =>
                                setShowArchivedThreads((prev) => !prev)
                              }
                              className={cn(
                                "cursor-pointer rounded border px-1.5 py-0.5 transition-colors duration-150",
                                showArchivedThreads
                                  ? "border-primary/40 bg-primary/12 text-foreground"
                                  : "border-transparent text-muted-foreground hover:text-foreground"
                              )}
                            >
                              Archived ({archivedThreadIds.length})
                            </button>
                          ) : null}
                        </div>
                      </div>

                      {filteredThreads.length === 0 ? (
                        <div className="rounded-md border border-dashed border-border/80 px-2 py-3 text-center text-[11px] text-muted-foreground">
                          {threadSearch || threadFilter !== "all"
                            ? "No matching threads"
                            : showArchivedThreads
                              ? "No archived threads"
                              : "No incoming threads"}
                        </div>
                      ) : (
                        filteredThreads.map((thread) => {
                          const isSelected =
                            activeView === "threads" &&
                            thread.id === activeThread.id;
                          const isManual = "isManualCapture" in thread;
                          const isResolved = resolvedThreadIds.includes(
                            thread.id
                          );
                          return (
                            <button
                              key={thread.id}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => {
                                handleSelectThread(thread);
                                if (activeSection !== "incoming_threads") {
                                  router.push(
                                    buildWorkspacePath(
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
                              <div className="flex items-center justify-between gap-1.5">
                                <span
                                  className={cn(
                                    "truncate text-[11px] font-medium leading-tight",
                                    isResolved &&
                                    "text-muted-foreground line-through"
                                  )}
                                >
                                  {thread.title}
                                </span>
                                {isManual ? (
                                  <span className="shrink-0 rounded border border-primary/30 bg-primary/10 px-1 py-px font-mono text-[9px] text-primary">
                                    Manual
                                  </span>
                                ) : isResolved ? (
                                  <Check
                                    className="size-2.5 shrink-0 text-[#4cc38a]"
                                    strokeWidth={2}
                                  />
                                ) : null}
                              </div>
                              <div className="flex items-center justify-between gap-1 font-mono text-[10px] text-muted-foreground">
                                <span className="inline-flex min-w-0 items-center gap-1 truncate">
                                  <SourceChannelIcon
                                    type={thread.sourceChannel.type}
                                    className="size-2.5 shrink-0"
                                  />
                                  <span className="truncate">
                                    {thread.sender}
                                  </span>
                                </span>
                                <span className="shrink-0 text-[9px] text-muted-foreground/70">
                                  {thread.time}
                                </span>
                              </div>
                            </button>
                          );
                        })
                      )}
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

        {/* VIEW 1: INCOMING THREADS (Resizable Split · Independent Panel Scrolling) */}
        {activeView === "threads" ? (
          <div
            ref={splitContainerRef}
            className="relative grid grid-cols-1 lg:min-h-0 lg:grid-cols-[var(--split-left)_minmax(0,1fr)] lg:overflow-hidden"
            style={{ "--split-left": `${splitPct.threads}%` } as React.CSSProperties}
          >
            <ResizeHandle
              label="Resize threads and copilot panels"
              className="left-[var(--split-left)]"
              valueNow={Math.round(splitPct.threads)}
              valueMin={28}
              valueMax={72}
              onResizeDelta={handleInnerSplitDelta}
              onReset={handleResetInnerSplit}
            />
            {/* PANE 2: Source Content + Workspace Context (scrolls independently on lg:) */}
            <div className="flex flex-col justify-between gap-6 border-b border-border bg-[#0b0c0f] p-5 lg:min-h-0 lg:overflow-y-auto lg:border-r lg:border-b-0 lg:p-6">
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-white/[0.03] px-2 py-1 text-[11px] font-medium text-foreground/90">
                      <SourceChannelIcon
                        type={activeThread.sourceChannel.type}
                        className="size-3.5 text-primary"
                      />
                      <span>{activeThread.sourceChannel.label}</span>
                    </span>
                    {activeManualCapture ? (
                      <span
                        className={cn(
                          "rounded border px-1.5 py-0.5 font-mono text-[10px] capitalize",
                          activeManualCapture.lifecycleState === "failed"
                            ? "border-destructive/40 bg-destructive/10 text-destructive"
                            : activeManualCapture.lifecycleState === "completed"
                              ? "border-[#4cc38a]/35 bg-[#4cc38a]/10 text-[#4cc38a]"
                              : "border-primary/30 bg-primary/10 text-primary"
                        )}
                      >
                        {activeManualCapture.lifecycleState}
                      </span>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleToggleResolveThread(activeThread.id)}
                      title={
                        isActiveThreadResolved
                          ? "Reopen thread"
                          : "Mark thread as resolved"
                      }
                      className={cn(
                        "inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border px-2 text-[11px] transition-colors duration-150",
                        isActiveThreadResolved
                          ? "border-[#4cc38a]/35 bg-[#4cc38a]/12 text-[#4cc38a]"
                          : "border-border bg-white/[0.02] text-muted-foreground hover:border-white/20 hover:text-foreground"
                      )}
                    >
                      <Check className="size-3" strokeWidth={1.8} />
                      <span>
                        {isActiveThreadResolved ? "Resolved" : "Resolve"}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleArchiveThread(activeThread.id)}
                      title={
                        isActiveThreadArchived
                          ? "Restore from archive"
                          : "Archive thread (E)"
                      }
                      className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md border border-border bg-white/[0.02] text-muted-foreground transition-colors duration-150 hover:border-white/20 hover:text-foreground"
                    >
                      <Archive className="size-3" strokeWidth={1.6} />
                    </button>

                    {activeManualCapture ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCapture({
                              sourceId: activeManualCapture.id,
                              contentType: activeManualCapture.contentType,
                              sourceTitle: activeManualCapture.title,
                              rawText: activeManualCapture.body,
                            });
                            setCaptureError(null);
                            setCaptureDialogOpen(true);
                          }}
                          className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border border-border bg-white/[0.02] px-2 text-[11px] text-muted-foreground transition-colors duration-150 hover:border-white/20 hover:text-foreground"
                        >
                          <Pencil className="size-3" strokeWidth={1.6} />
                          <span>Edit &amp; re-analyze</span>
                        </button>
                        <button
                          type="button"
                          aria-label="Delete manual capture"
                          title="Delete capture (accepted To-do tasks are preserved)"
                          onClick={() =>
                            handleDeleteManualCapture(activeManualCapture)
                          }
                          className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md border border-border bg-white/[0.02] text-muted-foreground transition-colors duration-150 hover:border-destructive/40 hover:text-destructive"
                        >
                          <Trash2 className="size-3" strokeWidth={1.6} />
                        </button>
                      </>
                    ) : null}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditingCapture(null);
                        setCaptureError(null);
                        setCaptureDialogOpen(true);
                      }}
                      className="h-7 gap-1 px-2.5 text-[11px]"
                    >
                      <Plus className="size-3" strokeWidth={1.8} />
                      <span>Add context</span>
                    </Button>
                  </div>
                </div>

                {/* Mobile thread selector */}
                <div className="flex flex-wrap items-center gap-1.5 lg:hidden">
                  {allThreads.map((thread) => {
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
                    href={buildWorkspacePath(workspace.name, "brain_vault")}
                    className="shrink-0 font-mono text-[10px] text-muted-foreground transition-colors duration-150 hover:text-foreground"
                  >
                    Open vault
                  </Link>
                </div>
              </div>
            </div>

            {/* PANE 3: Flex Column (Scrollable Collapsible Ghost Tasks + Activity on top | Bottom-docked Draft Composer) */}
            <div className="flex flex-col bg-[#111216] lg:h-full lg:min-h-0 lg:overflow-hidden">
              <div className="flex min-h-0 flex-1 flex-col gap-3 p-5 lg:overflow-y-auto lg:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setGhostTasksCollapsed((prev) => !prev)}
                    aria-expanded={!ghostTasksCollapsed}
                    className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground hover:text-primary"
                  >
                    <ScanText
                      className="size-3.5 text-primary"
                      strokeWidth={1.6}
                    />
                    <span>Ghost Tasks</span>
                    <ChevronDown
                      className={cn(
                        "size-3 text-muted-foreground transition-transform duration-150",
                        ghostTasksCollapsed && "-rotate-90"
                      )}
                      strokeWidth={1.75}
                    />
                    {activeManualCapture?.extractionMode ===
                      "preview_deterministic" ? (
                      <span className="rounded border border-border bg-white/[0.02] px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground">
                        Preview analyzer
                      </span>
                    ) : null}
                  </button>

                  <div className="flex items-center gap-2">
                    {dismissedThreadTaskCount > 0 && !ghostTasksCollapsed ? (
                      <button
                        type="button"
                        onClick={() => setShowDismissedTasks((prev) => !prev)}
                        className="cursor-pointer font-mono text-[10px] text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
                      >
                        {showDismissedTasks
                          ? "Hide dismissed"
                          : `Dismissed (${dismissedThreadTaskCount})`}
                      </button>
                    ) : null}
                    <span
                      className={cn(
                        "font-mono text-[11px] tabular-nums transition-colors duration-150",
                        linkedTaskId ? "text-primary" : "text-muted-foreground"
                      )}
                    >
                      {linkedTaskId
                        ? "Matched to source"
                        : `${pendingThreadTaskCount} pending`}
                    </span>
                  </div>
                </div>

                {ghostTasksCollapsed ? null : (
                  <>
                    {/* Extraction Failed State (distinct from 0-task result; preserves source for retry) */}
                    {activeManualCapture?.lifecycleState === "failed" ? (
                      <div className="flex flex-col gap-2.5 rounded-lg border border-destructive/40 bg-destructive/10 p-3.5 text-xs">
                        <div className="flex items-start gap-2 text-destructive">
                          <AlertCircle className="mt-0.5 size-4 shrink-0" />
                          <div className="flex flex-col gap-0.5">
                            <span className="font-medium">
                              Ghost Task extraction failed
                            </span>
                            <span className="text-[11px] text-destructive/90">
                              {activeManualCapture.extractionError ??
                                "Unable to analyze this capture right now."}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={isCapturing}
                            onClick={() =>
                              void handleRetryManualCapture(activeManualCapture)
                            }
                            className="h-7 gap-1.5 text-xs"
                          >
                            <RotateCw className="size-3" />
                            <span>Retry extraction</span>
                          </Button>
                        </div>
                      </div>
                    ) : visibleThreadTasks.length === 0 ? (
                      /* Empty / All-Reviewed States */
                      <div className="flex flex-col gap-1.5 rounded-lg border border-dashed border-border bg-white/[0.015] p-4 text-xs">
                        {activeThreadTasks.length === 0 ? (
                          <>
                            <span className="font-medium text-foreground/90">
                              No Ghost Tasks detected
                            </span>
                            <span className="text-[11px] leading-relaxed text-muted-foreground">
                              Omnex did not find any clear commitments or action
                              items in this source.
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="inline-flex items-center gap-1.5 font-medium text-[#4cc38a]">
                              <CheckCircle2 className="size-3.5" strokeWidth={1.8} />
                              <span>All Ghost Tasks reviewed</span>
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                              Every detected commitment has been accepted or
                              dismissed.
                            </span>
                          </>
                        )}
                      </div>
                    ) : (
                      <div
                        key={`${workspace.id}-${activeThread.id}-tasks`}
                        className="animate-pane-enter flex flex-col gap-2.5"
                      >
                        {visibleThreadTasks.map((task) => {
                          const dup = findDuplicateTask(
                            task,
                            workspaceManagedTasks
                          );
                          return (
                            <GhostTaskCard
                              key={task.id}
                              task={task}
                              sourceTimeLabel={activeThread.time}
                              isLinked={linkedTaskId === task.id}
                              duplicateTask={dup}
                              onHighlight={(id) => setLinkedTaskId(id)}
                              onReviewEvidence={(id) => handleFocusSourcePhrase(id)}
                              onAccept={(id) => void handleAcceptGhostTask(id)}
                              onAddToCalendar={(id) => handleAddToCalendar(id)}
                              onSaveEdit={handleSaveEditedGhostTask}
                              onDismiss={handleDismissGhostTask}
                              onRestore={handleRestoreGhostTask}
                              onViewDuplicateInTodo={() =>
                                router.push(
                                  buildWorkspacePath(workspace.name, "to_do")
                                )
                              }
                            />
                          );
                        })}
                      </div>
                    )}

                    {/* Lightweight Activity History (no separate dashboard) */}
                    {activeThreadActivity.length > 0 ? (
                      <div className="flex flex-col gap-1 border-t border-border/70 pt-2.5">
                        <span className="font-mono text-[10px] text-muted-foreground">
                          Recent activity
                        </span>
                        <div className="flex flex-col gap-1">
                          {activeThreadActivity.map((entry) => (
                            <div
                              key={entry.id}
                              className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground"
                            >
                              <span className="truncate">{entry.text}</span>
                              <span className="shrink-0 font-mono text-[10px] tabular-nums text-muted-foreground/75">
                                {entry.timestamp}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </>
                )}
              </div>

              {/* Milestone 3: Bottom-Docked Usable Draft Composer */}
              <DraftComposer
                workspaceShortName={workspace.shortName}
                draftText={draftText}
                tone={composerTone}
                isReady={activeDraftReady}
                isGenerating={isStreaming}
                isLiveAi={Boolean(supabaseConfigured && geminiConfigured)}
                errorMessage={draftError}
                vaultReferences={workspace.docs.map((d) => ({
                  id: d.id,
                  name: d.name,
                }))}
                onChangeDraft={(next) => {
                  setDraftText(next);
                  if (activeDraftReady) {
                    setDraftReadyByThread((prev) => ({
                      ...prev,
                      [activeThread.id]: false,
                    }));
                  }
                }}
                onChangeTone={(nextTone) => setComposerTone(nextTone)}
                onRegenerate={(inst, toneOverride) =>
                  void handleRegenerateDraft(inst, toneOverride)
                }
                onMarkReady={handleMarkDraftReady}
                onOpenVaultDoc={(docId) => {
                  setSelectedDocId(docId);
                  router.push(buildWorkspacePath(workspace.name, "brain_vault"));
                }}
                onCopySuccess={() =>
                  logActivity(activeThread.id, "Draft copied to clipboard")
                }
              />
            </div>
          </div>
        ) : null}

        {/* VIEW 2: BRAIN VAULT (Resizable Split) */}
        {activeView === "vault" ? (
          <div
            ref={splitContainerRef}
            className="animate-pane-enter relative grid grid-cols-1 lg:grid-cols-[var(--split-left)_minmax(0,1fr)]"
            style={{ "--split-left": `${splitPct.vault}%` } as React.CSSProperties}
          >
            <ResizeHandle
              label="Resize Brain Vault list and document panels"
              className="left-[var(--split-left)]"
              valueNow={Math.round(splitPct.vault)}
              valueMin={28}
              valueMax={72}
              onResizeDelta={handleInnerSplitDelta}
              onReset={handleResetInnerSplit}
            />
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
                  href={buildWorkspacePath(workspace.name, "incoming_threads")}
                  className="inline-flex shrink-0 items-center gap-1 font-medium text-foreground transition-colors hover:text-primary"
                >
                  <span>View threads</span>
                  <ArrowUpRight className="size-3.5" strokeWidth={1.6} />
                </Link>
              </div>
            </div>
          </div>
        ) : null}

        {/* VIEW 3: CALENDAR (Resizable Split) */}
        {activeView === "calendar" ? (
          <div
            ref={splitContainerRef}
            className="animate-pane-enter relative grid grid-cols-1 lg:grid-cols-[var(--split-left)_minmax(0,1fr)]"
            style={{ "--split-left": `${splitPct.calendar}%` } as React.CSSProperties}
          >
            <ResizeHandle
              label="Resize calendar and detail panels"
              className="left-[var(--split-left)]"
              valueNow={Math.round(splitPct.calendar)}
              valueMin={28}
              valueMax={72}
              onResizeDelta={handleInnerSplitDelta}
              onReset={handleResetInnerSplit}
            />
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
                        const isAccepted = entry.status === "accepted";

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
                        buildWorkspacePath(workspace.name, "incoming_threads")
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

        {/* VIEW 4: TO-DO (Resizable Split) */}
        {activeView === "todo" ? (
          <div
            ref={splitContainerRef}
            className="animate-pane-enter relative grid grid-cols-1 lg:grid-cols-[var(--split-left)_minmax(0,1fr)]"
            style={{ "--split-left": `${splitPct.todo}%` } as React.CSSProperties}
          >
            <ResizeHandle
              label="Resize to-do list and detail panels"
              className="left-[var(--split-left)]"
              valueNow={Math.round(splitPct.todo)}
              valueMin={28}
              valueMax={72}
              onResizeDelta={handleInnerSplitDelta}
              onReset={handleResetInnerSplit}
            />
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
                        buildWorkspacePath(workspace.name, "incoming_threads")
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

      {/* Milestone 2: Manual Capture Dialog (+ Add context) */}
      <ManualCaptureDialog
        open={captureDialogOpen}
        onOpenChange={(open) => {
          setCaptureDialogOpen(open);
          if (!open) {
            setEditingCapture(null);
            setCaptureError(null);
          }
        }}
        workspaceName={workspace.name}
        isLiveAi={Boolean(supabaseConfigured && geminiConfigured)}
        isProcessing={isCapturing}
        errorMessage={captureError}
        editingCapture={editingCapture}
        onSubmitCapture={handleSubmitManualCapture}
      />

      {/* Milestone 6: Global Command Search (Cmd+K) */}
      <WorkspaceCommandDialog
        open={commandOpen}
        onOpenChange={setCommandOpen}
        activeWorkspaceName={workspace.name}
        items={commandSearchItems}
        onQuickAddContext={() => {
          setEditingCapture(null);
          setCaptureError(null);
          setCaptureDialogOpen(true);
        }}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      {/* Milestone 6: Workspace Settings (AI behavior, sources, permissions) */}
      <WorkspaceSettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        workspaceName={workspace.name}
        isCompanyBrain={isCompanyBrain}
        supabaseConfigured={supabaseConfigured}
        aiBehavior={activeAiBehavior}
        onChangeAiBehavior={(next) => {
          setAiBehaviorByWs((prev) => ({
            ...prev,
            [workspace.id]: next,
          }));
          toast.success(`AI behavior set to ${next}`);
        }}
      />
    </div>
  );
}
