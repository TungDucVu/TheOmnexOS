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
  FileText,
  Inbox,
  ListTodo,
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
import { OmnexLoadingScreen } from "@/components/ui/omnex-loading-screen";
import { Spinner } from "@/components/ui/spinner";
import {
  DraftComposer,
  type AppliedVaultRuleRef,
  type ComposerTone,
} from "@/components/workspace/draft-composer";
import { GhostTaskCard } from "@/components/workspace/ghost-task-card";
import {
  ManualCaptureDialog,
  type ManualCaptureSubmitPayload,
} from "@/components/workspace/manual-capture-dialog";
import {
  AddTodoTaskDialog,
  AddVaultDocDialog,
} from "@/components/workspace/quick-add-dialogs";
import { ResizeHandle } from "@/components/workspace/resize-handle";
import { TodoMonthCalendar } from "@/components/workspace/todo-month-calendar";
import {
  VaultRulesPanel,
  type VaultRuleEditPatch,
} from "@/components/workspace/vault-rules-panel";
import {
  WorkspaceCommandDialog,
  type CommandSearchItem,
} from "@/components/workspace/workspace-command-dialog";
import {
  WorkspaceSettingsDialog,
  type WorkspaceAiBehavior,
} from "@/components/workspace/workspace-settings-dialog";
import {
  WORKSPACE_TOUR_STEPS,
  WorkspaceOnboardingTour,
  getActiveTourStepSession,
  isWorkspaceTourDone,
  markWorkspaceTourDone,
  setActiveTourStepSession,
} from "@/components/workspace/workspace-onboarding-tour";
import {
  computeVaultContentHash,
  detectVaultRuleConflicts,
  extractVaultRulesDeterministic,
  mapVaultRuleRecord,
  rankRelevantVaultRules,
  reconcileVaultRules,
  type ManagedVaultRule,
} from "@/lib/vault-rules";
import {
  buildCandidateFingerprint,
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
  type GhostCandidateRecord,
  type KnowledgeRecord,
  type PreviewAppWorkspace,
  type PreviewGhostTask,
  type PreviewThread,
  type TaskRecord,
  type VaultRuleRecord,
  type WorkspaceRecord,
} from "@/lib/sample-data";
import { createClient } from "@/lib/supabase/client";
import { resolveRelativeDeadline } from "@/lib/date-resolver";
import { getMarketingOrigin } from "@/lib/domains";
import { cn } from "@/lib/utils";
import {
  isWorkspaceSection,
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
  threads: 52,
  vault: 45,
  todo: 56,
};

const PANEL_LAYOUT_STORAGE_KEY = "omnex_panel_layout_v1";
const DEV_SANDBOX_STORAGE_KEY = "omnex_dev_sandbox_v1";

type TodoFilter = "all" | "open" | "done";
type ThreadFilter = "all" | "unread" | "with_tasks";
type VaultFilter = "all" | "active" | "review";

interface VaultBodySegment {
  text: string;
  ruleId?: string;
}

function buildHighlightedVaultSegments(
  body: string,
  rules: ManagedVaultRule[]
): VaultBodySegment[] {
  const matches: { start: number; end: number; ruleId: string }[] = [];

  for (const rule of rules) {
    if (!rule.sourceSnippet) continue;
    const idx = body.indexOf(rule.sourceSnippet);
    if (idx !== -1) {
      matches.push({
        start: idx,
        end: idx + rule.sourceSnippet.length,
        ruleId: rule.id,
      });
    }
  }

  matches.sort((a, b) => a.start - b.start);

  const segments: VaultBodySegment[] = [];
  let cursor = 0;

  for (const match of matches) {
    if (match.start < cursor) continue;
    if (match.start > cursor) {
      segments.push({ text: body.slice(cursor, match.start) });
    }
    segments.push({
      text: body.slice(match.start, match.end),
      ruleId: match.ruleId,
    });
    cursor = match.end;
  }

  if (cursor < body.length) {
    segments.push({ text: body.slice(cursor) });
  }

  return segments.length > 0 ? segments : [{ text: body }];
}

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
  tasks: TaskRecord[],
  usePreviewDemoData: boolean
): PreviewAppWorkspace {
  const wsDocs = knowledge.filter((k) => k.workspace_id === ws.id);
  const wsTasks = tasks.filter((t) => t.workspace_id === ws.id);

  // Brain Vault only stores reference files & notes (never raw incoming email threads)
  const vaultDocs = wsDocs.filter((k) => k.source_type !== "email");
  const realDocs = vaultDocs.map((k) => ({
    id: k.id,
    name: k.title,
    summary:
      k.content.length > 72
        ? `${k.content.slice(0, 72).trim()}...`
        : k.content,
    updated: "Saved",
    content: k.content,
  }));

  // Real authenticated workspaces NEVER receive hardcoded demo threads, docs, or tasks.
  // Brain Vault files & guidelines (source_type === "file") live strictly in Brain Vault and NEVER enter Incoming threads.
  if (!usePreviewDemoData) {
    const threadDocs = wsDocs.filter((k) => k.source_type !== "file");
    const realThreads: PreviewThread[] = threadDocs.map((k, idx) => {
      const attachedTasks =
        idx === 0
          ? wsTasks.map((t, i) => ({
              id: t.id,
              title: t.title,
              due: t.due_date ?? "",
              dueType: t.due_date ? ("explicit" as const) : ("relative" as const),
              priority: t.priority ?? "medium",
              sourcePhrase: t.source_snippet ?? "",
              calendar: {
                startCol: ((i % 3) + 1) as 1 | 2 | 3 | 4 | 5,
                endCol: Math.min(5, (i % 3) + 2) as 1 | 2 | 3 | 4 | 5,
                keywords: t.title.slice(0, 22),
                exactTime: t.due_date ?? "Unscheduled",
              },
            }))
          : [];

      const channelType = k.source_type === "email" ? "email" : "notes";
      const channelLabel =
        k.source_type === "email" ? "Manual · Email" : "Manual · Note";

      return {
        id: k.id,
        code: "SAVED",
        title: k.title,
        sender: "Saved context",
        initials: "SC",
        time: "saved",
        unread: false,
        sourceChannel: { type: channelType, label: channelLabel },
        body: k.content,
        vaultDoc: k.title,
        vaultExcerpt:
          k.content.length > 84
            ? `${k.content.slice(0, 84).trim()}...`
            : k.content,
        tasks: attachedTasks,
        roughDraft: "",
        aiDraft: "",
        voiceDrafts: {
          direct: "",
          warm: "",
          executive: "",
        },
        activity: [],
      };
    });

    return {
      id: ws.id,
      name: ws.name,
      shortName: ws.name.split(":").pop()?.trim() || ws.name,
      wsCode: `ws_${ws.id.slice(0, 4)}`,
      tone: ws.tone_of_voice || "Balanced, workspace-grounded drafts",
      docs: realDocs,
      threads: realThreads,
    };
  }

  // Dev / preview sandbox mode only
  const slugLower = slugifyWorkspaceName(ws.name);
  const bySlug =
    PREVIEW_APP_WORKSPACES.find(
      (p) => slugifyWorkspaceName(p.name) === slugLower
    ) ??
    (slugLower.includes("personal")
      ? PREVIEW_APP_WORKSPACES[1]
      : slugLower.includes("company") ||
          slugLower.includes("corp") ||
          slugLower.includes("acme")
        ? PREVIEW_APP_WORKSPACES[0]
        : undefined);
  const template =
    bySlug ?? PREVIEW_APP_WORKSPACES[index % PREVIEW_APP_WORKSPACES.length];

  const docs =
    realDocs.length > 0
      ? [
          ...realDocs,
          ...template.docs.filter(
            (td) => !realDocs.some((rd) => rd.id === td.id)
          ),
        ]
      : template.docs;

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
  initialGhostCandidates?: GhostCandidateRecord[];
  initialVaultRules?: VaultRuleRecord[];
  activeWorkspaceId: string;
  activeSection: WorkspaceRouteSection;
  userEmail: string | null;
  supabaseConfigured: boolean;
  geminiConfigured: boolean;
  routePrefix?: string;
  embedded?: boolean;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function parseSafeRetryAfter(
  headerValue: string | null,
  bodyRetryAfter?: number
): number {
  if (headerValue) {
    const trimmed = headerValue.trim();
    const parsedNum = Number(trimmed);
    if (Number.isFinite(parsedNum) && parsedNum > 0) {
      return Math.ceil(parsedNum);
    }
    const parsedDate = Date.parse(trimmed);
    if (!Number.isNaN(parsedDate)) {
      const diffSec = Math.ceil((parsedDate - Date.now()) / 1000);
      if (diffSec > 0) return diffSec;
    }
  }
  if (typeof bodyRetryAfter === "number" && Number.isFinite(bodyRetryAfter) && bodyRetryAfter > 0) {
    return Math.ceil(bodyRetryAfter);
  }
  return 60;
}

export function OmnexAppShell({
  initialWorkspaces,
  initialKnowledge,
  initialTasks,
  initialGhostCandidates = [],
  initialVaultRules = [],
  activeWorkspaceId,
  activeSection,
  userEmail,
  supabaseConfigured,
  geminiConfigured,
  routePrefix = "",
  embedded = false,
}: OmnexAppShellProps) {
  const router = useRouter();
  const buildWorkspacePath = (
    name: string,
    section: WorkspaceRouteSection = "workspace"
  ) => workspacePath(name, section, routePrefix);
  const [workspaces, setWorkspaces] =
    useState<WorkspaceRecord[]>(initialWorkspaces);
  const [embeddedWorkspaceId, setEmbeddedWorkspaceId] =
    useState<string>(activeWorkspaceId);
  const [localSection, setLocalSection] =
    useState<WorkspaceRouteSection>(activeSection);
  const [prevPropSectionKey, setPrevPropSectionKey] = useState(
    `${activeWorkspaceId}:${activeSection}`
  );
  const currentPropSectionKey = `${activeWorkspaceId}:${activeSection}`;
  if (currentPropSectionKey !== prevPropSectionKey) {
    setPrevPropSectionKey(currentPropSectionKey);
    setLocalSection(activeSection);
  }

  const effectiveWorkspaceId = embedded
    ? embeddedWorkspaceId
    : activeWorkspaceId;
  const effectiveSection = localSection;

  // Keep browser Back/Forward synced with instant in-workspace tab switches
  useEffect(() => {
    if (embedded || typeof window === "undefined") return;
    const handlePopState = () => {
      const segments = window.location.pathname.split("/").filter(Boolean);
      const last = segments[segments.length - 1];
      if (last && isWorkspaceSection(last)) {
        setLocalSection(last);
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [embedded]);

  const notify = {
    info: (msg: string, opts?: Parameters<typeof toast>[1]) => {
      if (!embedded) toast(msg, opts);
    },
    success: (msg: string) => {
      if (!embedded) toast.success(msg);
    },
    error: (msg: string) => {
      if (!embedded) toast.error(msg);
    },
  };

  function navigateWorkspace(
    targetName: string,
    section: WorkspaceRouteSection
  ) {
    if (embedded) {
      const match = workspaces.find((w) => w.name === targetName);
      if (match) setEmbeddedWorkspaceId(match.id);
      setLocalSection(section);
      return;
    }

    const activeWsName =
      workspaces.find((w) => w.id === activeWorkspaceId)?.name ?? targetName;
    if (
      slugifyWorkspaceName(targetName) === slugifyWorkspaceName(activeWsName)
    ) {
      setLocalSection(section);
      if (typeof window !== "undefined") {
        const nextUrl = buildWorkspacePath(targetName, section);
        if (window.location.pathname !== nextUrl) {
          window.history.pushState(window.history.state, "", nextUrl);
        }
      }
      return;
    }

    router.push(buildWorkspacePath(targetName, section));
  }
  const [knowledge, setKnowledge] =
    useState<KnowledgeRecord[]>(initialKnowledge);
  const [tasks] = useState<TaskRecord[]>(initialTasks);
  const [isPending, startTransition] = useTransition();
  const [switchingWorkspaceId, setSwitchingWorkspaceId] = useState<
    string | null
  >(null);
  const [showSwitchLoader, setShowSwitchLoader] = useState(false);

  // Only show full-screen loader if switching workspaces takes > 150ms (avoids flicker on instant switches)
  useEffect(() => {
    if (!switchingWorkspaceId || switchingWorkspaceId === activeWorkspaceId) {
      queueMicrotask(() => {
        setShowSwitchLoader(false);
        setSwitchingWorkspaceId(null);
      });
      return;
    }
    const timer = window.setTimeout(() => {
      setShowSwitchLoader(true);
    }, 150);
    return () => window.clearTimeout(timer);
  }, [switchingWorkspaceId, activeWorkspaceId]);

  const [createOpen, setCreateOpen] = useState(false);
  const [newWsName, setNewWsName] = useState("");
  const [newWsTone, setNewWsTone] = useState("Direct, concise, executive");

  const activeView: OmnexAppView = sectionToView(effectiveSection);
  const usePreviewDemoData = embedded || !supabaseConfigured;

  const hydratedWorkspaces = useMemo(
    () =>
      workspaces.map((ws, idx) =>
        hydrateWorkspaceData(ws, idx, knowledge, tasks, usePreviewDemoData)
      ),
    [workspaces, knowledge, tasks, usePreviewDemoData]
  );

  const workspace =
    hydratedWorkspaces.find((w) => w.id === effectiveWorkspaceId) ??
    hydratedWorkspaces[0] ??
    PREVIEW_APP_WORKSPACES[0];

  const [threadsDropdownOpen, setThreadsDropdownOpen] = useState<boolean>(true);
  const [vaultDropdownOpen, setVaultDropdownOpen] = useState<boolean>(true);
  const [vaultSearch, setVaultSearch] = useState<string>("");
  const [vaultFilter, setVaultFilter] = useState<VaultFilter>("all");
  const [analyzingDocId, setAnalyzingDocId] = useState<string | null>(null);
  const [vaultAnalyzeError, setVaultAnalyzeError] = useState<string | null>(null);
  const [linkedVaultRuleId, setLinkedVaultRuleId] = useState<string | null>(null);
  const vaultHighlightRefs = useRef<Record<string, HTMLSpanElement | null>>({});
  const [vaultRulesByWs, setVaultRulesByWs] = useState<
    Record<string, ManagedVaultRule[]>
  >(() => {
    const docNameById = new Map(initialKnowledge.map((k) => [k.id, k.title]));
    const grouped: Record<string, ManagedVaultRule[]> = {};
    for (const r of initialVaultRules) {
      const mapped = mapVaultRuleRecord(r, docNameById.get(r.source_doc_id));
      const list = grouped[r.workspace_id] ?? [];
      list.push(mapped);
      grouped[r.workspace_id] = list;
    }
    return grouped;
  });
  const [selectedThreadId, setSelectedThreadId] = useState<string>(
    workspace.threads[0]?.id ?? ""
  );
  const [selectedDocId, setSelectedDocId] = useState<string>(
    workspace.docs[0]?.id ?? ""
  );
  const [selectedTodoId, setSelectedTodoId] = useState<string>(
    workspace.threads[0]?.tasks[0]?.id ?? ""
  );
  const [todoFilter, setTodoFilter] = useState<TodoFilter>("all");
  const [todoCalendarOpen, setTodoCalendarOpen] = useState(false);
  const [addDocOpen, setAddDocOpen] = useState(false);
  const [editingVaultDoc, setEditingVaultDoc] = useState<{
    id: string;
    title: string;
    content: string;
  } | null>(null);
  const [addTaskOpen, setAddTaskOpen] = useState(false);
  const [completedTaskIds, setCompletedTaskIds] = useState<string[]>(() =>
    initialTasks.filter((t) => t.status === "done").map((t) => t.id)
  );
  const [linkedTaskId, setLinkedTaskId] = useState<string | null>(null);
  const [composerTone, setComposerTone] = useState<ComposerTone>("professional");
  const [draftText, setDraftText] = useState<string>(
    workspace.threads[0]?.roughDraft ?? ""
  );
  const [draftReadyByThread, setDraftReadyByThread] = useState<
    Record<string, boolean>
  >({});
  const [appliedDraftRulesByThread, setAppliedDraftRulesByThread] = useState<
    Record<string, AppliedVaultRuleRef[]>
  >({});
  const [draftError, setDraftError] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState<boolean>(false);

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
  const [tourOpen, setTourOpen] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [aiBehaviorByWs, setAiBehaviorByWs] = useState<
    Record<string, WorkspaceAiBehavior>
  >({});

  // Auto-open lightweight 4-step spotlight tour on `?tour=1` or resume across section navigation
  useEffect(() => {
    if (embedded || typeof window === "undefined") return;
    let cancelled = false;

    queueMicrotask(() => {
      if (cancelled) return;
      const resumedStep = getActiveTourStepSession(workspace.id);
      if (resumedStep !== null) {
        setTourStep(resumedStep);
        setTourOpen(true);
        return;
      }

      const params = new URLSearchParams(window.location.search);
      if (params.get("tour") === "1" && !isWorkspaceTourDone(workspace.id)) {
        params.delete("tour");
        const nextSearch = params.toString();
        const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ""}${window.location.hash}`;
        window.history.replaceState(window.history.state, "", nextUrl);

        setActiveTourStepSession(workspace.id, 0);
        setTourStep(0);
        setTourOpen(true);
        if (activeView !== "vault") {
          setLocalSection("brain_vault");
          const vaultUrl = workspacePath(
            workspace.name,
            "brain_vault",
            routePrefix
          );
          window.history.replaceState(window.history.state, "", vaultUrl);
        }
      }
    });

    return () => {
      cancelled = true;
    };
  }, [embedded, workspace.id, workspace.name, activeView, router, routePrefix]);

  // Prefetch all 3 workspace sections while tour is open so tab switches are instant
  useEffect(() => {
    if (!tourOpen || embedded) return;
    router.prefetch(workspacePath(workspace.name, "brain_vault", routePrefix));
    router.prefetch(
      workspacePath(workspace.name, "incoming_threads", routePrefix)
    );
    router.prefetch(workspacePath(workspace.name, "to_do", routePrefix));
  }, [tourOpen, embedded, workspace.name, routePrefix, router]);

  function handleTourStepChange(nextIdx: number) {
    const clamped = Math.max(
      0,
      Math.min(WORKSPACE_TOUR_STEPS.length - 1, nextIdx)
    );
    const targetStep = WORKSPACE_TOUR_STEPS[clamped]!;
    setActiveTourStepSession(workspace.id, clamped);
    setTourStep(clamped);

    const targetView = sectionToView(targetStep.section);
    if (activeView !== targetView) {
      navigateWorkspace(workspace.name, targetStep.section);
    }
  }

  function handleFinishTour() {
    markWorkspaceTourDone(workspace.id);
    setTourOpen(false);
  }

  function handleReplayTour() {
    setSettingsOpen(false);
    setActiveTourStepSession(workspace.id, 0);
    setTourStep(0);
    setTourOpen(true);
    if (activeView !== "vault") {
      navigateWorkspace(workspace.name, "brain_vault");
    }
  }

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
      const fromThreads = ws.threads.flatMap((thread) =>
        thread.tasks.map((task) => {
          const built = buildManagedTaskFromPreview(task, ws.id, thread);
          // Persisted DB tasks in real workspaces are already accepted To-do items
          return !usePreviewDemoData
            ? { ...built, status: "accepted" as const }
            : built;
        })
      );

      // In real workspaces, hydrate persisted ghost_task_candidates (pending/accepted/dismissed)
      // separately from accepted DB tasks, then append standalone DB tasks not already linked.
      if (!usePreviewDemoData) {
        const persistedCandidates: ManagedGhostTask[] = initialGhostCandidates
          .filter((c) => c.workspace_id === ws.id)
          .map((c, i) => {
            const matchedThread = ws.threads.find((th) => th.id === c.source_id);
            return {
              id: c.id,
              workspaceId: ws.id,
              sourceId: c.source_id ?? "manual-todo",
              itemType: c.item_type,
              title: c.title,
              originalTitle: c.original_title,
              owner: c.owner,
              due: c.due_date,
              rawDeadlineText: c.raw_deadline_text,
              normalizedDueIso: c.normalized_due_iso,
              deadlineCertainty: c.deadline_certainty,
              isConditional: c.is_conditional,
              conditionTrigger: c.condition_trigger,
              taskConfidence: c.confidence,
              confidenceReason:
                c.confidence_reason ??
                "Detected commitment in captured source text.",
              evidenceVerified: c.evidence_verified,
              priority: c.priority,
              sourcePhrase: c.source_snippet,
              originalSnippet: c.original_snippet,
              status: c.review_status,
              acceptedTaskId: c.accepted_task_id,
              dismissReason: c.dismiss_reason ?? undefined,
              userEdited: c.user_edited,
              addedToCalendar: false,
              calendar: {
                startCol: ((i % 5) + 1) as 1 | 2 | 3 | 4 | 5,
                endCol: ((i % 5) + 1) as 1 | 2 | 3 | 4 | 5,
                keywords: c.title.slice(0, 20),
                exactTime: c.due_date ?? "Unscheduled",
              },
              provenance: {
                sourceId: c.source_id ?? "manual-todo",
                sourceTitle: matchedThread?.title ?? "Captured thread",
                sourceSender: matchedThread?.sender ?? "Manual Capture",
                sourceChannelLabel:
                  matchedThread?.sourceChannel.label ?? "Email · Captured",
                sourcePhrase: c.source_snippet,
              },
            };
          });

        const linkedAcceptedTaskIds = new Set(
          persistedCandidates
            .map((c) => c.acceptedTaskId)
            .filter((id): id is string => Boolean(id))
        );
        const seenIds = new Set([
          ...persistedCandidates.map((c) => c.id),
          ...linkedAcceptedTaskIds,
        ]);

        const unlinkedFromThreads = fromThreads.filter(
          (t) => !seenIds.has(t.id)
        );
        for (const t of unlinkedFromThreads) seenIds.add(t.id);

        const standaloneTasks: ManagedGhostTask[] = tasks
          .filter((t) => t.workspace_id === ws.id && !seenIds.has(t.id))
          .map((t, i) => ({
            id: t.id,
            workspaceId: ws.id,
            sourceId: "manual-todo",
            title: t.title,
            originalTitle: t.title,
            owner: null,
            due: t.due_date ?? null,
            deadlineCertainty: t.due_date ? "explicit_datetime" : "none",
            taskConfidence: "high",
            confidenceReason: "Saved To-do item.",
            evidenceVerified: true,
            priority: t.priority ?? "medium",
            sourcePhrase: t.source_snippet ?? "",
            originalSnippet: t.source_snippet ?? "",
            status: "accepted" as const,
            acceptedTaskId: t.id,
            addedToCalendar: false,
            calendar: {
              startCol: ((i % 5) + 1) as 1 | 2 | 3 | 4 | 5,
              endCol: ((i % 5) + 1) as 1 | 2 | 3 | 4 | 5,
              keywords: t.title.slice(0, 20),
              exactTime: t.due_date ?? "Unscheduled",
            },
            provenance: {
              sourceId: "manual-todo",
              sourceTitle: "Manual task",
              sourceSender: "Manual",
              sourceChannelLabel: "Manual · To-do",
              sourcePhrase: t.source_snippet ?? "",
            },
          }));
        initial[ws.id] = [
          ...persistedCandidates,
          ...unlinkedFromThreads,
          ...standaloneTasks,
        ];
      } else {
        initial[ws.id] = fromThreads;
      }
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
  const acceptingIdsRef = useRef<Set<string>>(new Set());

  // Resizable panels state (persisted in localStorage)
  const [railWidth, setRailWidth] = useState<number>(DEFAULT_RAIL_WIDTH);
  const [splitPct, setSplitPct] =
    useState<Record<OmnexAppView, number>>(DEFAULT_SPLIT_PCT);
  const [layoutHydrated, setLayoutHydrated] = useState(false);
  const [devStateHydrated, setDevStateHydrated] = useState(false);
  const persistDevSandbox = !supabaseConfigured && !embedded;

  // Persist /dev/... sandbox state in sessionStorage across [section] route navigations
  useEffect(() => {
    if (!persistDevSandbox) return;
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const raw = sessionStorage.getItem(DEV_SANDBOX_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as {
            managedTasksByWs?: Record<string, ManagedGhostTask[]>;
            completedTaskIds?: string[];
            resolvedThreadIdsByWs?: Record<string, string[]>;
            archivedThreadIdsByWs?: Record<string, string[]>;
            manualCapturesByWs?: Record<string, ManualCaptureThread[]>;
            knowledge?: KnowledgeRecord[];
          };
          if (parsed.managedTasksByWs) {
            setManagedTasksByWs((prev) => ({
              ...prev,
              ...parsed.managedTasksByWs,
            }));
          }
          if (Array.isArray(parsed.completedTaskIds)) {
            setCompletedTaskIds(parsed.completedTaskIds);
          }
          if (parsed.resolvedThreadIdsByWs) {
            setResolvedThreadIdsByWs(parsed.resolvedThreadIdsByWs);
          }
          if (parsed.archivedThreadIdsByWs) {
            setArchivedThreadIdsByWs(parsed.archivedThreadIdsByWs);
          }
          if (parsed.manualCapturesByWs) {
            setManualCapturesByWs(parsed.manualCapturesByWs);
          }
          if (Array.isArray(parsed.knowledge) && parsed.knowledge.length > 0) {
            setKnowledge(parsed.knowledge);
          }
        }
      } catch {
        // Ignore storage errors
      }
      setDevStateHydrated(true);
    });
    return () => {
      cancelled = true;
    };
  }, [persistDevSandbox]);

  useEffect(() => {
    if (!persistDevSandbox || !devStateHydrated) return;
    try {
      sessionStorage.setItem(
        DEV_SANDBOX_STORAGE_KEY,
        JSON.stringify({
          managedTasksByWs,
          completedTaskIds,
          resolvedThreadIdsByWs,
          archivedThreadIdsByWs,
          manualCapturesByWs,
          knowledge,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }, [
    persistDevSandbox,
    devStateHydrated,
    managedTasksByWs,
    completedTaskIds,
    resolvedThreadIdsByWs,
    archivedThreadIdsByWs,
    manualCapturesByWs,
    knowledge,
  ]);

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
  const manualCaptureIds = new Set(manualCaptures.map((m) => m.id));
  const allThreads: PreviewThread[] = [
    ...manualCaptures,
    ...workspace.threads.filter((t) => !manualCaptureIds.has(t.id)),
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

  const activeThread: PreviewThread | null =
    filteredThreads.find((t) => t.id === selectedThreadId) ??
    allThreads.find((t) => t.id === selectedThreadId) ??
    filteredThreads[0] ??
    allThreads[0] ??
    workspace.threads[0] ??
    null;

  const isActiveThreadResolved = activeThread
    ? resolvedThreadIds.includes(activeThread.id)
    : false;
  const isActiveThreadArchived = activeThread
    ? archivedThreadIds.includes(activeThread.id)
    : false;
  const activeDraftReady = activeThread
    ? Boolean(draftReadyByThread[activeThread.id])
    : false;
  const activeAiBehavior: WorkspaceAiBehavior =
    aiBehaviorByWs[workspace.id] ?? "proactive";
  const isCompanyBrain =
    workspace.name.toLowerCase().includes("company") ||
    workspace.name.toLowerCase().includes("agency");

  const activeManualCapture: ManualCaptureThread | null = activeThread
    ? (manualCaptures.find((m) => m.id === activeThread.id) ?? null)
    : null;

  const activeThreadTasks = activeThread
    ? workspaceManagedTasks.filter((t) => t.sourceId === activeThread.id)
    : [];
  const visibleThreadTasks = showDismissedTasks
    ? activeThreadTasks
    : activeThreadTasks.filter((t) => t.status !== "dismissed");
  const pendingThreadTaskCount = activeThreadTasks.filter(
    (t) => t.status === "pending"
  ).length;
  const dismissedThreadTaskCount = activeThreadTasks.filter(
    (t) => t.status === "dismissed"
  ).length;

  const activeThreadActivity = activeThread
    ? (activityByWs[workspace.id] ?? [])
        .filter((entry) => entry.sourceId === activeThread.id)
        .slice(0, 4)
    : [];

  const activeDoc =
    workspace.docs.find((d) => d.id === selectedDocId) ??
    workspace.docs[0] ??
    null;

  const workspaceVaultRules = useMemo(
    () => vaultRulesByWs[workspace.id] ?? [],
    [vaultRulesByWs, workspace.id]
  );

  const workspaceRuleConflicts = useMemo(
    () => detectVaultRuleConflicts(workspaceVaultRules),
    [workspaceVaultRules]
  );

  const activeDocRules = useMemo(
    () =>
      activeDoc
        ? workspaceVaultRules.filter((r) => r.sourceDocId === activeDoc.id)
        : [],
    [activeDoc, workspaceVaultRules]
  );

  const activeDocSegments = useMemo(
    () =>
      activeDoc
        ? buildHighlightedVaultSegments(
            activeDoc.content,
            activeDocRules.filter((r) => r.reviewStatus !== "dismissed")
          )
        : [],
    [activeDoc, activeDocRules]
  );

  const filteredVaultDocs = useMemo(() => {
    const q = vaultSearch.trim().toLowerCase();
    return workspace.docs.filter((doc) => {
      if (
        q &&
        !doc.name.toLowerCase().includes(q) &&
        !doc.summary.toLowerCase().includes(q)
      ) {
        return false;
      }
      const docRules = workspaceVaultRules.filter(
        (r) => r.sourceDocId === doc.id && r.reviewStatus !== "dismissed"
      );
      const activeCount = docRules.filter(
        (r) => r.isActive && r.reviewStatus === "approved"
      ).length;
      const pendingCount = docRules.filter(
        (r) => !r.isActive || r.reviewStatus !== "approved"
      ).length;

      if (vaultFilter === "active") return activeCount > 0;
      if (vaultFilter === "review") return pendingCount > 0 || docRules.length === 0;
      return true;
    });
  }, [workspace.docs, vaultSearch, vaultFilter, workspaceVaultRules]);

  // To-do entries: ONLY accepted tasks (Ghost Tasks must be explicitly accepted first; survives source deletion)
  const allWorkspaceEntries = workspaceManagedTasks
    .filter((t) => t.status === "accepted")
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
        normalizedDueIso: task.normalizedDueIso ?? null,
        addedToCalendar: Boolean(task.addedToCalendar),
        priority: task.priority,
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
        owner: task.owner,
        taskOrigin: task.taskOrigin ?? "explicit",
        triggeredByRuleId: task.triggeredByRuleId ?? null,
        triggeredByRuleTitle: task.triggeredByRuleTitle ?? null,
        triggeredByDocName: task.triggeredByDocName ?? null,
        vaultDoc:
          task.triggeredByDocName ??
          sourceThread?.vaultDoc ??
          activeDoc?.name ??
          "Brain Vault",
        vaultExcerpt:
          task.triggeredByRuleTitle
            ? `${task.taskOrigin === "sop_inferred" ? "SOP-inferred" : "Rule-routed"}: ${task.triggeredByRuleTitle}`
            : (sourceThread?.vaultExcerpt ??
              activeDoc?.summary ??
              "No vault document linked yet."),
        startCol: task.calendar.startCol,
        endCol: task.calendar.endCol,
        keywords: task.calendar.keywords,
        exactTime: task.calendar.exactTime,
      };
    });

  const visibleTodoEntries = (() => {
    const filtered = allWorkspaceEntries.filter((entry) => {
      const isDone = completedTaskIds.includes(entry.id);
      if (todoFilter === "open") return !isDone;
      if (todoFilter === "done") return isDone;
      return true;
    });

    const nowIso = new Date().toISOString();
    const clientTz =
      typeof Intl !== "undefined"
        ? Intl.DateTimeFormat().resolvedOptions().timeZone
        : "UTC";

    const getSortTimestamp = (entry: (typeof filtered)[number]): number => {
      if (entry.normalizedDueIso) {
        const m = entry.normalizedDueIso.match(
          /^(\d{4})-(\d{1,2})-(\d{1,2})(?:T(\d{2}):(\d{2}))?/
        );
        if (m) {
          return Date.UTC(
            Number(m[1]),
            Number(m[2]) - 1,
            Number(m[3]),
            Number(m[4] ?? "23"),
            Number(m[5] ?? "59")
          );
        }
      }
      const resolved =
        resolveRelativeDeadline(entry.due, nowIso, clientTz) ??
        resolveRelativeDeadline(entry.exactTime, nowIso, clientTz);
      if (resolved) {
        const tm = resolved.normalizedIso.match(/T(\d{2}):(\d{2})$/);
        return Date.UTC(
          resolved.year,
          resolved.month,
          resolved.day,
          Number(tm?.[1] ?? "23"),
          Number(tm?.[2] ?? "59")
        );
      }
      return Number.POSITIVE_INFINITY;
    };

    return [...filtered].sort(
      (a, b) => getSortTimestamp(a) - getSortTimestamp(b)
    );
  })();

  const activeTodoEntry =
    visibleTodoEntries.find((entry) => entry.id === selectedTodoId) ??
    visibleTodoEntries[0] ??
    allWorkspaceEntries[0];

  const openTodoCount = allWorkspaceEntries.filter(
    (entry) => !completedTaskIds.includes(entry.id)
  ).length;
  const doneTodoCount = allWorkspaceEntries.length - openTodoCount;

  const bodySegments = activeThread
    ? buildHighlightedSegments(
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
      )
    : [];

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
    notify.success(alreadyResolved ? "Thread reopened" : "Marked as resolved");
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
      notify.info("Thread archived", {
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
      notify.success("Thread restored to inbox");
    }
  }

  async function handleSaveThreadToVault(thread: PreviewThread) {
    if (embedded) return;
    const alreadySaved = workspace.docs.some(
      (d) =>
        d.name.trim().toLowerCase() === thread.title.trim().toLowerCase() &&
        d.content.trim() === thread.body.trim()
    );
    if (alreadySaved) {
      notify.info("Already saved in Brain Vault");
      return;
    }

    if (supabaseConfigured && userEmail && UUID_REGEX.test(workspace.id)) {
      try {
        const res = await fetch("/api/knowledge", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            workspaceId: workspace.id,
            title: thread.title.slice(0, 160),
            content: thread.body.slice(0, 20000),
            sourceType: "file",
          }),
        });
        if (!res.ok) {
          notify.error("Could not save thread to Brain Vault.");
          return;
        }
        const { item } = (await res.json()) as { item?: KnowledgeRecord };
        if (item) {
          setKnowledge((prev) => [item, ...prev]);
        }
        logActivity(thread.id, `Saved to Brain Vault: "${thread.title}"`);
        notify.success("Saved to Brain Vault");
        router.refresh();
        return;
      } catch {
        notify.error("Network error while saving to Brain Vault.");
        return;
      }
    }

    const localItem: KnowledgeRecord = {
      id: createClientId("vault-doc"),
      workspace_id: workspace.id,
      title: thread.title.slice(0, 160),
      content: thread.body,
      source_type: "file",
      created_at: new Date().toISOString(),
    };
    setKnowledge((prev) => [localItem, ...prev]);
    logActivity(thread.id, `Saved to Brain Vault: "${thread.title}"`);
    notify.success("Saved to Brain Vault");
  }

  async function handleDeleteVaultDoc(docId: string) {
    if (embedded) return;
    const remaining = workspace.docs.filter((d) => d.id !== docId);
    setKnowledge((prev) => prev.filter((k) => k.id !== docId));
    setVaultRulesByWs((prev) => ({
      ...prev,
      [workspace.id]: (prev[workspace.id] ?? []).filter(
        (r) => r.sourceDocId !== docId
      ),
    }));
    setSelectedDocId(remaining[0]?.id ?? "");

    if (supabaseConfigured && userEmail && UUID_REGEX.test(docId)) {
      try {
        const res = await fetch(
          `/api/knowledge?id=${encodeURIComponent(docId)}`,
          { method: "DELETE" }
        );
        if (!res.ok) {
          notify.error("Failed to delete document from Brain Vault.");
          return;
        }
        notify.success("Deleted from Brain Vault");
        router.refresh();
      } catch {
        notify.error("Network error while deleting document.");
      }
    } else {
      notify.success("Deleted from Brain Vault");
    }
  }

  function updateWorkspaceVaultRules(
    updater: (prev: ManagedVaultRule[]) => ManagedVaultRule[]
  ) {
    setVaultRulesByWs((prev) => ({
      ...prev,
      [workspace.id]: updater(prev[workspace.id] ?? []),
    }));
  }

  async function handleAnalyzeVaultDoc(
    doc: {
      id: string;
      name: string;
      content: string;
    },
    opts?: { fromAutoAnalyze?: boolean }
  ) {
    if (embedded || analyzingDocId) return;
    setAnalyzingDocId(doc.id);
    setVaultAnalyzeError(null);

    const contentHash = computeVaultContentHash(doc.content);
    const useLiveAi = Boolean(
      supabaseConfigured && userEmail && geminiConfigured && UUID_REGEX.test(workspace.id)
    );

    try {
      let extracted: ManagedVaultRule[] = [];

      if (useLiveAi) {
        const res = await fetch("/api/ai/analyze-vault", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            workspaceId: workspace.id,
            sourceDocId: doc.id,
            docTitle: doc.name,
            content: doc.content,
          }),
        });

        const json = (await res.json().catch(() => ({}))) as {
          error?: string;
          retryAfterSec?: number;
          rules?: Array<{
            ruleType: ManagedVaultRule["ruleType"];
            appliesTo: ManagedVaultRule["appliesTo"];
            title: string;
            triggerCondition: string;
            expectedAction: string;
            defaultOwner: string | null;
            sourceSnippet: string;
            evidenceVerified: boolean;
            fingerprint: string;
          }>;
          sourceContentHash?: string;
        };

        if (!res.ok) {
          if (res.status === 429) {
            const retrySec = parseSafeRetryAfter(
              res.headers.get("Retry-After"),
              json.retryAfterSec
            );
            const message = opts?.fromAutoAnalyze
              ? `Saved to Brain Vault · AI SOP analysis is rate-limited — retry in ${retrySec}s`
              : `AI SOP analysis is rate-limited — retry in ${retrySec}s`;
            setVaultAnalyzeError(message);
            notify.error(message);
            return;
          }
          if (res.status === 503) {
            const message = opts?.fromAutoAnalyze
              ? "Saved to Brain Vault · AI SOP analysis temporarily unavailable — click Analyze SOPs to retry."
              : (json.error ?? "AI SOP analysis temporarily unavailable.");
            setVaultAnalyzeError(message);
            notify.error(message);
            return;
          }
          const message =
            json.error ?? `SOP analysis failed (HTTP ${res.status}).`;
          setVaultAnalyzeError(message);
          notify.error(message);
          return;
        }

        const effectiveHash = json.sourceContentHash ?? contentHash;
        extracted = (json.rules ?? []).map((r, idx) => ({
          id: createClientId(`vr-${idx}`),
          workspaceId: workspace.id,
          sourceDocId: doc.id,
          sourceDocName: doc.name,
          ruleType: r.ruleType,
          appliesTo: r.appliesTo,
          title: r.title,
          originalTitle: r.title,
          triggerCondition: r.triggerCondition,
          expectedAction: r.expectedAction,
          defaultOwner: r.defaultOwner,
          defaultOwnerId: null,
          sourceSnippet: r.sourceSnippet,
          originalSnippet: r.sourceSnippet,
          evidenceVerified: r.evidenceVerified,
          reviewStatus: "pending_review",
          isActive: false,
          isStale: false,
          userEdited: false,
          sourceContentHash: effectiveHash,
          fingerprint: r.fingerprint,
        }));
      } else {
        extracted = extractVaultRulesDeterministic({
          content: doc.content,
          workspaceId: workspace.id,
          sourceDocId: doc.id,
          sourceDocName: doc.name,
        });
      }

      const existingForDoc = workspaceVaultRules.filter(
        (r) => r.sourceDocId === doc.id
      );
      const { reconciled, added, skippedCount } = reconcileVaultRules(
        existingForDoc,
        extracted,
        contentHash
      );

      let finalReconciled = reconciled;

      if (
        added.length > 0 &&
        supabaseConfigured &&
        userEmail &&
        UUID_REGEX.test(workspace.id) &&
        UUID_REGEX.test(doc.id)
      ) {
        try {
          const persistRes = await fetch("/api/vault-rules", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              workspaceId: workspace.id,
              rules: added.map((r) => ({
                sourceDocId: doc.id,
                ruleType: r.ruleType,
                appliesTo: r.appliesTo.length > 0 ? r.appliesTo : ["ghost_tasks", "email_drafts"],
                title: r.title.slice(0, 200),
                originalTitle: r.originalTitle.slice(0, 200),
                triggerCondition: r.triggerCondition.slice(0, 400),
                expectedAction: r.expectedAction.slice(0, 500),
                defaultOwner: r.defaultOwner ? r.defaultOwner.slice(0, 120) : null,
                defaultOwnerId: r.defaultOwnerId,
                sourceSnippet: (r.sourceSnippet || r.title).slice(0, 1000),
                originalSnippet: (r.originalSnippet || r.sourceSnippet || r.title).slice(0, 1000),
                evidenceVerified: r.evidenceVerified,
                sourceContentHash: r.sourceContentHash.slice(0, 120),
                fingerprint: r.fingerprint.slice(0, 240),
              })),
            }),
          });
          if (persistRes.ok) {
            const persistJson = (await persistRes.json()) as {
              rules?: VaultRuleRecord[];
            };
            if (persistJson.rules && persistJson.rules.length > 0) {
              const idByFingerprint = new Map(
                persistJson.rules.map((row) => [row.fingerprint, row.id])
              );
              finalReconciled = reconciled.map((rule) => {
                const persistedId = idByFingerprint.get(rule.fingerprint);
                return persistedId ? { ...rule, id: persistedId } : rule;
              });
            }
            router.refresh();
          } else {
            const errJson = (await persistRes.json().catch(() => ({}))) as {
              error?: string;
            };
            notify.error(
              errJson.error
                ? `Could not save Vault rules: ${errJson.error}`
                : `Could not save Vault rules (HTTP ${persistRes.status}).`
            );
          }
        } catch {
          notify.error("Network error while saving Vault rules.");
        }
      }

      updateWorkspaceVaultRules((prev) => [
        ...prev.filter((r) => r.sourceDocId !== doc.id),
        ...finalReconciled,
      ]);

      if (added.length > 0) {
        notify.success(
          `Extracted ${added.length} ${added.length === 1 ? "rule" : "rules"} · Review & approve to activate`
        );
      } else if (skippedCount > 0) {
        notify.info("No new rules found — existing rules preserved.");
      } else {
        notify.info("No actionable SOPs or policies detected in this document.");
      }
    } catch {
      const message = "Network error while analyzing Brain Vault document.";
      setVaultAnalyzeError(message);
      notify.error(message);
    } finally {
      setAnalyzingDocId(null);
    }
  }

  function handleToggleVaultRuleActive(ruleId: string, nextActive: boolean) {
    updateWorkspaceVaultRules((prev) =>
      prev.map((r) =>
        r.id === ruleId
          ? {
              ...r,
              isActive: nextActive,
              reviewStatus: nextActive ? "approved" : "pending_review",
              isStale: false,
            }
          : r
      )
    );

    if (supabaseConfigured && userEmail && UUID_REGEX.test(ruleId)) {
      void fetch("/api/vault-rules", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: ruleId,
          isActive: nextActive,
          reviewStatus: nextActive ? "approved" : "pending_review",
          isStale: false,
        }),
      })
        .then((res) => {
          if (res.ok) router.refresh();
        })
        .catch(() => {});
    }

    notify.success(
      nextActive
        ? "Rule approved & activated for this workspace"
        : "Rule deactivated (pending approval)"
    );
  }

  function handleEditVaultRule(ruleId: string, patch: VaultRuleEditPatch) {
    updateWorkspaceVaultRules((prev) =>
      prev.map((r) =>
        r.id === ruleId
          ? {
              ...r,
              title: patch.title,
              triggerCondition: patch.triggerCondition,
              expectedAction: patch.expectedAction,
              defaultOwner: patch.defaultOwner,
              userEdited: true,
              isStale: false,
            }
          : r
      )
    );

    if (supabaseConfigured && userEmail && UUID_REGEX.test(ruleId)) {
      void fetch("/api/vault-rules", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: ruleId,
          title: patch.title,
          triggerCondition: patch.triggerCondition,
          expectedAction: patch.expectedAction,
          defaultOwner: patch.defaultOwner,
          userEdited: true,
          isStale: false,
        }),
      })
        .then((res) => {
          if (res.ok) router.refresh();
        })
        .catch(() => {});
    }

    notify.success("Rule updated");
  }

  function handleDismissVaultRule(ruleId: string) {
    updateWorkspaceVaultRules((prev) =>
      prev.map((r) =>
        r.id === ruleId
          ? { ...r, reviewStatus: "dismissed", isActive: false }
          : r
      )
    );

    if (supabaseConfigured && userEmail && UUID_REGEX.test(ruleId)) {
      void fetch("/api/vault-rules", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: ruleId,
          reviewStatus: "dismissed",
          isActive: false,
        }),
      })
        .then((res) => {
          if (res.ok) router.refresh();
        })
        .catch(() => {});
    }
  }

  function handleRestoreVaultRule(ruleId: string) {
    updateWorkspaceVaultRules((prev) =>
      prev.map((r) =>
        r.id === ruleId
          ? { ...r, reviewStatus: "pending_review", isActive: false }
          : r
      )
    );

    if (supabaseConfigured && userEmail && UUID_REGEX.test(ruleId)) {
      void fetch("/api/vault-rules", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: ruleId,
          reviewStatus: "pending_review",
          isActive: false,
        }),
      })
        .then((res) => {
          if (res.ok) router.refresh();
        })
        .catch(() => {});
    }
  }

  async function handleDeleteVaultRule(ruleId: string) {
    updateWorkspaceVaultRules((prev) => prev.filter((r) => r.id !== ruleId));

    if (supabaseConfigured && userEmail && UUID_REGEX.test(ruleId)) {
      try {
        const res = await fetch(
          `/api/vault-rules?id=${encodeURIComponent(ruleId)}`,
          { method: "DELETE" }
        );
        if (!res.ok) {
          notify.error("Could not delete rule from database.");
          return;
        }
        router.refresh();
      } catch {
        notify.error("Network error while deleting rule.");
        return;
      }
    }
    notify.success("Rule deleted");
  }

  function handleFocusVaultRuleSnippet(ruleId: string) {
    setLinkedVaultRuleId(ruleId);
    const el = vaultHighlightRefs.current[ruleId];
    if (el) {
      el.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }

  async function handleRegenerateDraft(
    instruction: string,
    overrideTone?: ComposerTone,
    senderSignature?: string
  ) {
    if (!activeThread) return;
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
            senderSignature: senderSignature?.trim() || undefined,
          }),
        });
        if (!res.ok || !res.body) {
          const err = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(err.error ?? "Draft generation failed");
        }
        const appliedHeader = res.headers.get("X-Omnex-Applied-Rules");
        if (appliedHeader) {
          try {
            const parsedRules = JSON.parse(
              decodeURIComponent(appliedHeader)
            ) as AppliedVaultRuleRef[];
            if (Array.isArray(parsedRules)) {
              setAppliedDraftRulesByThread((prev) => ({
                ...prev,
                [activeThread.id]: parsedRules,
              }));
            }
          } catch {
            // Ignore malformed header
          }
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
    if (!activeThread) return;
    const nextReady = !activeDraftReady;
    setDraftReadyByThread((prev) => ({
      ...prev,
      [activeThread.id]: nextReady,
    }));
    logActivity(
      activeThread.id,
      nextReady ? "Draft marked ready" : "Draft returned to editing"
    );
    notify.success(nextReady ? "Draft marked ready" : "Draft unlocked");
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
    const activeForSource = forSource.filter((t) => t.status !== "dismissed");

    // Auto-resolve the parent thread once every non-dismissed Ghost Task in it has been accepted
    if (
      activeForSource.length > 0 &&
      activeForSource.every((t) => t.status === "accepted")
    ) {
      setResolvedThreadIdsByWs((prev) => {
        const current = prev[workspace.id] ?? [];
        if (current.includes(sourceId)) return prev;
        return { ...prev, [workspace.id]: [...current, sourceId] };
      });
      logActivity(sourceId, "All Ghost Tasks accepted · Thread resolved");
    }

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

  function patchGhostCandidateInDb(
    candidateId: string,
    payload: Record<string, unknown>
  ) {
    if (!supabaseConfigured || !userEmail || !UUID_REGEX.test(candidateId)) {
      return;
    }
    void fetch("/api/ghost-tasks", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: candidateId, ...payload }),
    })
      .then((res) => {
        if (!res.ok) {
          notify.error("Could not save Ghost Task change to database.");
        }
      })
      .catch(() => {
        notify.error("Network error while saving Ghost Task change.");
      });
  }

  async function handleAcceptGhostTask(taskId: string) {
    const target = workspaceManagedTasks.find((t) => t.id === taskId);
    if (!target || target.status === "accepted") return;
    if (acceptingIdsRef.current.has(taskId)) return;
    acceptingIdsRef.current.add(taskId);

    const nowLabel = formatShortTimestamp();
    const updatedAll = workspaceManagedTasks.map((t) =>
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
    updateWorkspaceTasks(() => updatedAll);
    markManualCaptureCompletedIfReviewed(target.sourceId, updatedAll);
    logActivity(target.sourceId, `Ghost Task accepted: "${target.title}"`);
    notify.success("Added to To-do");

    try {
      if (supabaseConfigured && userEmail) {
        // Prefer single atomic & idempotent Postgres RPC when candidate is persisted in DB
        if (UUID_REGEX.test(taskId)) {
          const rpcRes = await fetch("/api/ghost-tasks/accept", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ candidateId: taskId }),
          });
          if (rpcRes.ok) {
            const data = (await rpcRes.json()) as {
              task?: TaskRecord;
            };
            if (data.task?.id) {
              updateWorkspaceTasks((list) =>
                list.map((t) =>
                  t.id === taskId
                    ? { ...t, acceptedTaskId: data.task!.id }
                    : t
                )
              );
            }
            router.refresh();
            return;
          }
          const rpcErr = (await rpcRes.json().catch(() => ({}))) as {
            migrationPending?: boolean;
          };
          if (!rpcErr.migrationPending) {
            notify.error("Failed to persist accepted task. Please retry.");
            return;
          }
        }

        // Backward-compatible fallback when migration 0002 is not yet applied
        const res = await fetch("/api/tasks", {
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
        if (res.ok) {
          const { task: savedTask } = (await res.json()) as {
            task?: TaskRecord;
          };
          if (savedTask?.id) {
            updateWorkspaceTasks((list) =>
              list.map((t) =>
                t.id === taskId
                  ? { ...t, acceptedTaskId: savedTask.id }
                  : t
              )
            );
            patchGhostCandidateInDb(taskId, {
              reviewStatus: "accepted",
              acceptedTaskId: savedTask.id,
              dismissReason: null,
            });
          }
          router.refresh();
        } else {
          notify.error("Failed to save task to To-do.");
        }
      }
    } catch {
      notify.error("Network error while saving task to To-do.");
    } finally {
      acceptingIdsRef.current.delete(taskId);
    }
  }

  function handleUnacceptGhostTask(taskId: string) {
    const target = workspaceManagedTasks.find((t) => t.id === taskId);
    if (!target || target.status !== "accepted") return;

    const acceptedTaskIdToRemove = target.acceptedTaskId ?? taskId;
    const updatedAll = workspaceManagedTasks.map((t) =>
      t.id === taskId
        ? {
            ...t,
            status: "pending" as const,
            acceptedAt: undefined,
            acceptedTaskId: null,
          }
        : t
    );
    updateWorkspaceTasks(() => updatedAll);
    setCompletedTaskIds((prev) =>
      prev.filter((id) => id !== taskId && id !== acceptedTaskIdToRemove)
    );
    setResolvedThreadIdsByWs((prev) => ({
      ...prev,
      [workspace.id]: (prev[workspace.id] ?? []).filter(
        (id) => id !== target.sourceId
      ),
    }));
    markManualCaptureCompletedIfReviewed(target.sourceId, updatedAll);
    logActivity(target.sourceId, `Removed from To-do: "${target.title}"`);
    notify.info("Removed from To-do");

    if (supabaseConfigured && userEmail) {
      if (UUID_REGEX.test(taskId)) {
        void fetch("/api/ghost-tasks/unaccept", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ candidateId: taskId }),
        })
          .then(async (res) => {
            if (res.ok) {
              router.refresh();
              return;
            }
            const errBody = (await res.json().catch(() => ({}))) as {
              migrationPending?: boolean;
            };
            if (errBody.migrationPending) {
              patchGhostCandidateInDb(taskId, {
                reviewStatus: "pending",
                acceptedTaskId: null,
              });
              if (UUID_REGEX.test(acceptedTaskIdToRemove)) {
                await fetch(
                  `/api/tasks?id=${encodeURIComponent(acceptedTaskIdToRemove)}`,
                  { method: "DELETE" }
                );
                router.refresh();
              }
            }
          })
          .catch(() => {
            notify.error("Network error while removing task from To-do.");
          });
      } else if (UUID_REGEX.test(acceptedTaskIdToRemove)) {
        void fetch(
          `/api/tasks?id=${encodeURIComponent(acceptedTaskIdToRemove)}`,
          { method: "DELETE" }
        )
          .then((res) => {
            if (res.ok) router.refresh();
          })
          .catch(() => {});
      }
    }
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
    const updatedAll = workspaceManagedTasks.map((t) =>
      t.id === taskId
        ? {
            ...t,
            originalTitle: t.originalTitle ?? t.title,
            originalSnippet: t.originalSnippet ?? t.sourcePhrase,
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
    updateWorkspaceTasks(() => updatedAll);
    markManualCaptureCompletedIfReviewed(target.sourceId, updatedAll);
    logActivity(
      target.sourceId,
      acceptAfterSave
        ? `Ghost Task edited & accepted: "${patch.title}"`
        : `Ghost Task edited: "${patch.title}"`
    );
    notify.success(acceptAfterSave ? "Saved and added to To-do" : "Task updated");

    patchGhostCandidateInDb(taskId, {
      title: patch.title,
      dueDate: patch.due,
      deadlineCertainty: patch.deadlineCertainty,
      priority: patch.priority,
      userEdited: true,
      ...(acceptAfterSave ? { reviewStatus: "accepted", dismissReason: null } : {}),
    });

    if (acceptAfterSave && supabaseConfigured && userEmail && target.status !== "accepted") {
      void fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspaceId: workspace.id,
          title: patch.title,
          dueDate: patch.due,
          priority: patch.priority,
          sourceSnippet: target.sourcePhrase,
          isAiSuggested: true,
        }),
      })
        .then(async (res) => {
          if (!res.ok) return;
          const { task: savedTask } = (await res.json()) as { task?: TaskRecord };
          if (savedTask?.id) {
            updateWorkspaceTasks((list) =>
              list.map((t) =>
                t.id === taskId ? { ...t, acceptedTaskId: savedTask.id } : t
              )
            );
            patchGhostCandidateInDb(taskId, { acceptedTaskId: savedTask.id });
          }
          router.refresh();
        })
        .catch(() => {});
    }
  }

  function handleDismissGhostTask(taskId: string, reason: DismissReason) {
    const target = workspaceManagedTasks.find((t) => t.id === taskId);
    if (!target) return;
    const nowLabel = formatShortTimestamp();
    const updatedAll = workspaceManagedTasks.map((t) =>
      t.id === taskId
        ? {
            ...t,
            status: "dismissed" as const,
            dismissReason: reason,
            dismissedAt: nowLabel,
          }
        : t
    );
    updateWorkspaceTasks(() => updatedAll);
    markManualCaptureCompletedIfReviewed(target.sourceId, updatedAll);
    logActivity(
      target.sourceId,
      `Ghost Task dismissed (${DISMISS_REASON_LABELS[reason]})`
    );

    patchGhostCandidateInDb(taskId, {
      reviewStatus: "dismissed",
      dismissReason: reason,
    });

    // 4-second Undo toast restoring state cleanly to pending; dismissal record remains stored after timeout
    notify.info(`Dismissed · ${DISMISS_REASON_LABELS[reason]}`, {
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
    const updatedAll = workspaceManagedTasks.map((t) =>
      t.id === taskId
        ? {
            ...t,
            status: "pending" as const,
            dismissReason: undefined,
            dismissedAt: undefined,
          }
        : t
    );
    updateWorkspaceTasks(() => updatedAll);
    markManualCaptureCompletedIfReviewed(target.sourceId, updatedAll);
    logActivity(target.sourceId, `Ghost Task restored: "${target.title}"`);

    patchGhostCandidateInDb(taskId, {
      reviewStatus: "pending",
      dismissReason: null,
    });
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
      const clientTimezone =
        typeof Intl !== "undefined"
          ? Intl.DateTimeFormat().resolvedOptions().timeZone
          : "UTC";
      const res = await fetch("/api/ai/extract-tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspaceId: workspace.id,
          rawText,
          contentType,
          sourceTitle,
          referenceTimeIso: new Date().toISOString(),
          timezone: clientTimezone,
        }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error ?? "Extraction service failed");
      }
      const data = (await res.json()) as {
        tasks?: Array<{
          itemType?: "task" | "follow_up" | "event" | "commitment";
          title: string;
          owner?: string | null;
          dueDate?: string | null;
          rawDeadlineText?: string | null;
          normalizedDueIso?: string | null;
          deadlineCertainty?: DeadlineCertainty;
          isConditional?: boolean;
          conditionTrigger?: string | null;
          confidence?: "high" | "medium" | "needs_review";
          confidenceReason?: string;
          confidenceBreakdown?: {
            action: "high" | "medium" | "low";
            owner: "high" | "medium" | "low";
            deadline: "high" | "medium" | "low";
          };
          evidenceVerified?: boolean;
          priority?: "high" | "medium" | "low";
          sourceSnippet: string;
          taskOrigin?: "explicit" | "sop_inferred";
          triggeredByRuleId?: string | null;
          triggeredByRuleTitle?: string | null;
          triggeredByDocName?: string | null;
        }>;
      };
      extractionMode = "live_ai";
      extractedTasks = (data.tasks ?? []).map((item, idx) => ({
        id: `mc-ai-${sourceId}-${idx + 1}`,
        workspaceId: workspace.id,
        sourceId,
        itemType: item.itemType ?? "task",
        title: item.title,
        originalTitle: item.title,
        owner: item.owner ?? null,
        due: item.dueDate ?? item.rawDeadlineText ?? null,
        rawDeadlineText: item.rawDeadlineText ?? item.dueDate ?? null,
        normalizedDueIso: item.normalizedDueIso ?? null,
        deadlineCertainty:
          item.deadlineCertainty ?? (item.dueDate ? "ambiguous" : "none"),
        isConditional: Boolean(item.isConditional),
        conditionTrigger: item.isConditional
          ? (item.conditionTrigger ?? null)
          : null,
        taskConfidence: item.confidence ?? "medium",
        confidenceReason:
          item.confidenceReason ??
          "Detected commitment in captured source text.",
        confidenceBreakdown: item.confidenceBreakdown,
        evidenceVerified: item.evidenceVerified ?? true,
        priority: item.priority ?? "medium",
        sourcePhrase: item.sourceSnippet,
        originalSnippet: item.sourceSnippet,
        status: "pending",
        addedToCalendar: false,
        taskOrigin: item.taskOrigin ?? "explicit",
        triggeredByRuleId: item.triggeredByRuleId ?? null,
        triggeredByRuleTitle: item.triggeredByRuleTitle ?? null,
        triggeredByDocName: item.triggeredByDocName ?? null,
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
    const existingForSourceNow = workspaceManagedTasks.filter(
      (t) => t.sourceId === sourceId
    );
    const newlyAddedCandidates =
      isReanalysis && existingForSourceNow.length > 0
        ? reconcileReanalyzedTasks(existingForSourceNow, extractedTasks)
            .reconciled.filter(
              (c) => !existingForSourceNow.some((e) => e.id === c.id)
            )
        : extractedTasks;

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

    // Persist newly extracted Ghost Task Candidates to public.ghost_task_candidates
    if (
      supabaseConfigured &&
      userEmail &&
      newlyAddedCandidates.length > 0 &&
      UUID_REGEX.test(workspace.id)
    ) {
      try {
        const persistRes = await fetch("/api/ghost-tasks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            workspaceId: workspace.id,
            candidates: newlyAddedCandidates.map((c) => ({
              sourceId: UUID_REGEX.test(sourceId) ? sourceId : null,
              itemType: c.itemType ?? "task",
              title: c.title,
              originalTitle: c.originalTitle ?? c.title,
              owner: c.owner,
              dueDate: c.due,
              rawDeadlineText: c.rawDeadlineText ?? c.due,
              normalizedDueIso: c.normalizedDueIso ?? null,
              deadlineCertainty: c.deadlineCertainty,
              isConditional: Boolean(c.isConditional),
              conditionTrigger: c.conditionTrigger ?? null,
              confidence: c.taskConfidence,
              confidenceReason: c.confidenceReason,
              evidenceVerified: c.evidenceVerified ?? true,
              priority: c.priority,
              sourceSnippet: c.sourcePhrase,
              originalSnippet: c.originalSnippet ?? c.sourcePhrase,
              fingerprint: buildCandidateFingerprint(c),
            })),
          }),
        });
        if (persistRes.ok) {
          const { candidates: savedRows } = (await persistRes.json()) as {
            candidates?: GhostCandidateRecord[];
          };
          if (savedRows && savedRows.length === newlyAddedCandidates.length) {
            const idMap = new Map<string, string>();
            newlyAddedCandidates.forEach((localItem, idx) => {
              const saved = savedRows[idx];
              if (saved?.id) idMap.set(localItem.id, saved.id);
            });
            if (idMap.size > 0) {
              updateWorkspaceTasks((allTasks) =>
                allTasks.map((t) => {
                  const dbId = idMap.get(t.id);
                  return dbId ? { ...t, id: dbId } : t;
                })
              );
            }
          }
        }
      } catch {
        // Non-blocking fallback if migration 0001 has not been applied yet
      }
    }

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
    let persistedSourceId = sourceId;

    // Persist new OR edited Manual Capture to Supabase knowledge_items when authenticated
    if (isReanalysis) {
      setKnowledge((prev) =>
        prev.map((k) =>
          k.id === persistedSourceId
            ? { ...k, title: derivedTitle, content: payload.rawText }
            : k
        )
      );
      if (
        supabaseConfigured &&
        userEmail &&
        UUID_REGEX.test(persistedSourceId)
      ) {
        try {
          const patchRes = await fetch("/api/knowledge", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id: persistedSourceId,
              title: derivedTitle,
              content: payload.rawText,
            }),
          });
          if (patchRes.ok) {
            const { item } = (await patchRes.json()) as {
              item?: KnowledgeRecord;
            };
            if (item) {
              setKnowledge((prev) =>
                prev.map((k) => (k.id === item.id ? item : k))
              );
            }
            router.refresh();
          } else {
            notify.error("Could not save updated thread to database.");
          }
        } catch {
          notify.error("Network error while saving updated thread.");
        }
      }
    } else if (supabaseConfigured && userEmail) {
      try {
        const knRes = await fetch("/api/knowledge", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            workspaceId: workspace.id,
            title: derivedTitle,
            content: payload.rawText,
            sourceType: payload.contentType === "email" ? "email" : "note",
          }),
        });
        if (knRes.ok) {
          const { item } = (await knRes.json()) as { item?: KnowledgeRecord };
          if (item) {
            persistedSourceId = item.id;
            setKnowledge((prev) => [item, ...prev]);
          }
        }
      } catch {
        // Non-blocking fallback
      }
    }

    const vaultDocName = activeDoc?.name ?? derivedTitle;
    const vaultDocSummary = activeDoc?.summary ?? payload.rawText.slice(0, 84);
    const channelType: PreviewThread["sourceChannel"]["type"] =
      payload.contentType === "email"
        ? "email"
        : payload.contentType === "message"
          ? "slack"
          : "notes";

    const captureRecord: ManualCaptureThread = {
      id: persistedSourceId,
      code: "MANUAL",
      title: derivedTitle,
      sender:
        payload.contentType === "email"
          ? "Email capture"
          : payload.contentType === "meeting_notes"
            ? "Meeting notes"
            : payload.contentType === "message"
              ? "Message capture"
              : "Manual Capture",
      initials: payload.contentType === "email" ? "EM" : "MC",
      time: "just now",
      unread: false,
      sourceChannel: { type: channelType, label: channelLabel },
      body: payload.rawText,
      vaultDoc: vaultDocName,
      vaultExcerpt: vaultDocSummary,
      tasks: [],
      roughDraft: `Following up on "${derivedTitle}"...`,
      aiDraft: `Following up on "${derivedTitle}" based on ${vaultDocName}.`,
      voiceDrafts: {
        direct: `Following up on "${derivedTitle}" based on ${vaultDocName}.`,
        warm: `Thanks for sharing "${derivedTitle}". Here's a quick follow-up grounded in ${vaultDocName}.`,
        executive: `Summary follow-up for "${derivedTitle}" per ${vaultDocName}.`,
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
                sourceChannel: {
                  type:
                    payload.contentType === "email"
                      ? "email"
                      : payload.contentType === "message"
                        ? "slack"
                        : "notes",
                  label: channelLabel,
                },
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
        sourceId: persistedSourceId,
        contentType: payload.contentType,
        sourceTitle: derivedTitle,
        rawText: payload.rawText,
        isReanalysis,
      });

      setSelectedThreadId(persistedSourceId);
      setLinkedTaskId(null);
      setThreadsDropdownOpen(true);
      setCaptureDialogOpen(false);
      setEditingCapture(null);
      if (
        effectiveSection !== "incoming_threads" &&
        effectiveSection !== "workspace"
      ) {
        navigateWorkspace(workspace.name, "incoming_threads");
      }
      notify.success(
        isReanalysis ? "Capture re-analyzed" : "Context captured for review"
      );
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to extract Ghost Tasks";
      setManualCapturesByWs((prev) => ({
        ...prev,
        [workspace.id]: (prev[workspace.id] ?? []).map((item) =>
          item.id === persistedSourceId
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
      logActivity(persistedSourceId, `Extraction failed: ${message}`);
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
      notify.success("Extraction completed");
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
      notify.error(message);
    } finally {
      captureLockRef.current = false;
      setIsCapturing(false);
    }
  }

  /**
   * Requirement #2: Deleting a manual capture NEVER cascade-deletes accepted To-do tasks.
   * Surviving accepted tasks retain minimum provenance metadata (`sourceDeleted: true`).
   */
  async function handleDeleteManualCapture(thread: PreviewThread) {
    setDeletedSourceIdsByWs((prev) => ({
      ...prev,
      [workspace.id]: [...(prev[workspace.id] ?? []), thread.id],
    }));
    setKnowledge((prev) => prev.filter((k) => k.id !== thread.id));
    setManualCapturesByWs((prev) => ({
      ...prev,
      [workspace.id]: (prev[workspace.id] ?? []).filter(
        (item) => item.id !== thread.id
      ),
    }));
    updateWorkspaceTasks((list) =>
      list
        .filter((t) => !(t.sourceId === thread.id && t.status !== "accepted"))
        .map((t) =>
          t.sourceId === thread.id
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
    const nextFallback = allThreads.find((t) => t.id !== thread.id);
    setSelectedThreadId(nextFallback?.id ?? "");

    if (supabaseConfigured && userEmail && UUID_REGEX.test(thread.id)) {
      try {
        const res = await fetch(
          `/api/knowledge?id=${encodeURIComponent(thread.id)}`,
          { method: "DELETE" }
        );
        if (!res.ok) {
          notify.error("Could not delete context from database.");
          return;
        }
        router.refresh();
      } catch {
        notify.error("Network error while deleting context.");
        return;
      }
    }

    notify.success("Context deleted · Accepted To-do tasks preserved");
  }

  async function handleIngestResult(
    res: Response,
    autoAnalyze: boolean
  ): Promise<string | null> {
    const json = (await res.json().catch(() => ({}))) as {
      error?: string;
      retryAfterSec?: number;
      item?: KnowledgeRecord;
      deduplicated?: boolean;
      truncated?: boolean;
      contentHash?: string;
    };

    if (!res.ok) {
      if (res.status === 429) {
        const retrySec = parseSafeRetryAfter(
          res.headers.get("Retry-After"),
          json.retryAfterSec
        );
        return `Too many ingestion requests — retry in ${retrySec}s.`;
      }
      return json.error ?? `Could not import document (HTTP ${res.status}).`;
    }

    const item = json.item;
    if (!item) {
      return "Unexpected empty response from ingestion service.";
    }

    const docHash = json.contentHash ?? computeVaultContentHash(item.content);
    const existingLocalMatch =
      !supabaseConfigured || !userEmail
        ? knowledge.find(
            (k) =>
              k.workspace_id === workspace.id &&
              k.source_type === "file" &&
              computeVaultContentHash(k.content) === docHash
          )
        : undefined;

    const effectiveItem = existingLocalMatch ?? item;
    const isDeduplicated = Boolean(json.deduplicated || existingLocalMatch);

    setKnowledge((prev) =>
      prev.some((k) => k.id === effectiveItem.id)
        ? prev
        : [effectiveItem, ...prev]
    );
    setSelectedDocId(effectiveItem.id);
    setVaultAnalyzeError(null);

    const hasMatchingRules = workspaceVaultRules.some(
      (r) =>
        r.sourceDocId === effectiveItem.id &&
        r.reviewStatus !== "dismissed" &&
        r.sourceContentHash === docHash
    );

    if (isDeduplicated) {
      notify.info("Document already exists in Brain Vault");
      if (autoAnalyze && !hasMatchingRules) {
        void handleAnalyzeVaultDoc(
          {
            id: effectiveItem.id,
            name: effectiveItem.title,
            content: effectiveItem.content,
          },
          { fromAutoAnalyze: true }
        );
      }
      return null;
    }

    if (supabaseConfigured && userEmail) {
      router.refresh();
    }
    if (json.truncated) {
      notify.success(
        "Added to Brain Vault · Long document trimmed to 20,000 chars at paragraph boundary"
      );
    } else {
      notify.success("Added to Brain Vault");
    }

    if (autoAnalyze) {
      void handleAnalyzeVaultDoc(
        {
          id: effectiveItem.id,
          name: effectiveItem.title,
          content: effectiveItem.content,
        },
        { fromAutoAnalyze: true }
      );
    }
    return null;
  }

  async function handleIngestVaultFile(payload: {
    file: File;
    title?: string;
    autoAnalyze: boolean;
  }): Promise<string | null> {
    const isDevSandbox = routePrefix === "/dev" && !embedded;
    if (!supabaseConfigured || !userEmail) {
      if (isDevSandbox) {
        try {
          const formData = new FormData();
          formData.append("workspaceId", workspace.id);
          formData.append("file", payload.file);
          if (payload.title) formData.append("title", payload.title);
          const res = await fetch("/api/dev/ingest-preview", {
            method: "POST",
            body: formData,
          });
          return await handleIngestResult(res, payload.autoAnalyze);
        } catch {
          return "Network error while uploading document in dev sandbox.";
        }
      }

      // Preview/offline fallback for .md/.txt files
      const ext = payload.file.name.split(".").pop()?.toLowerCase() ?? "";
      if (ext !== "md" && ext !== "txt") {
        return "Sign in to upload PDF or DOCX files.";
      }
      const text = await payload.file.text();
      if (text.trim().length < 10) {
        return "Document contains too little readable text (minimum 10 characters).";
      }
      const localDoc: KnowledgeRecord = {
        id: createClientId("doc"),
        workspace_id: workspace.id,
        title:
          payload.title ||
          payload.file.name.replace(/\.[^.]+$/, "") ||
          "Uploaded Document",
        content: text.trim().slice(0, 20_000),
        source_type: "file",
        created_at: new Date().toISOString(),
      };
      setKnowledge((prev) => [localDoc, ...prev]);
      setSelectedDocId(localDoc.id);
      notify.success("Added to Brain Vault");
      if (payload.autoAnalyze) {
        void handleAnalyzeVaultDoc(
          { id: localDoc.id, name: localDoc.title, content: localDoc.content },
          { fromAutoAnalyze: true }
        );
      }
      return null;
    }

    try {
      const formData = new FormData();
      formData.append("workspaceId", workspace.id);
      formData.append("file", payload.file);
      if (payload.title) formData.append("title", payload.title);
      const res = await fetch("/api/knowledge/ingest", {
        method: "POST",
        body: formData,
      });
      return await handleIngestResult(res, payload.autoAnalyze);
    } catch {
      return "Network error while uploading document.";
    }
  }

  async function handleIngestVaultUrl(payload: {
    url: string;
    title?: string;
    autoAnalyze: boolean;
  }): Promise<string | null> {
    const isDevSandbox = routePrefix === "/dev" && !embedded;
    if (!supabaseConfigured || !userEmail) {
      if (!isDevSandbox) {
        return "Sign in to import URLs into your Brain Vault.";
      }
      try {
        const res = await fetch("/api/dev/ingest-preview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            workspaceId: workspace.id,
            url: payload.url,
            title: payload.title,
          }),
        });
        return await handleIngestResult(res, payload.autoAnalyze);
      } catch {
        return "Network error while importing URL in dev sandbox.";
      }
    }
    try {
      const res = await fetch("/api/knowledge/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspaceId: workspace.id,
          url: payload.url,
          title: payload.title,
        }),
      });
      return await handleIngestResult(res, payload.autoAnalyze);
    } catch {
      return "Network error while importing URL.";
    }
  }

  async function handleAddVaultDoc(payload: {
    id?: string;
    title: string;
    content: string;
    autoAnalyze?: boolean;
  }): Promise<string | null> {
    if (payload.id) {
      const targetId = payload.id;
      setKnowledge((prev) =>
        prev.map((k) =>
          k.id === targetId
            ? { ...k, title: payload.title, content: payload.content }
            : k
        )
      );
      updateWorkspaceVaultRules((prev) =>
        prev.map((r) =>
          r.sourceDocId === targetId
            ? { ...r, sourceDocName: payload.title }
            : r
        )
      );

      if (supabaseConfigured && userEmail && UUID_REGEX.test(targetId)) {
        try {
          const res = await fetch("/api/knowledge", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id: targetId,
              title: payload.title,
              content: payload.content,
            }),
          });
          if (!res.ok) {
            return "Could not save updated document.";
          }
          const { item } = (await res.json()) as { item?: KnowledgeRecord };
          if (item) {
            setKnowledge((prev) =>
              prev.map((k) => (k.id === item.id ? item : k))
            );
          }
          router.refresh();
        } catch {
          return "Network error while updating document.";
        }
      }

      setEditingVaultDoc(null);
      notify.success("Document updated · Re-analyzing SOPs...");
      void handleAnalyzeVaultDoc(
        {
          id: targetId,
          name: payload.title,
          content: payload.content,
        },
        { fromAutoAnalyze: true }
      );
      return null;
    }

    if (supabaseConfigured && userEmail) {
      const res = await fetch("/api/knowledge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspaceId: workspace.id,
          title: payload.title,
          content: payload.content,
          sourceType: "file",
        }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        return err.error ?? "Could not save document.";
      }
      const { item } = (await res.json()) as { item?: KnowledgeRecord };
      if (item) {
        setKnowledge((prev) => [item, ...prev]);
        setSelectedDocId(item.id);
        notify.success("Added to Brain Vault");
        router.refresh();
        if (payload.autoAnalyze) {
          void handleAnalyzeVaultDoc(
            { id: item.id, name: item.title, content: item.content },
            { fromAutoAnalyze: true }
          );
        }
        return null;
      }
    }

    const localDoc: KnowledgeRecord = {
      id: createClientId("doc"),
      workspace_id: workspace.id,
      title: payload.title,
      content: payload.content,
      source_type: "note",
      created_at: new Date().toISOString(),
    };
    setKnowledge((prev) => [localDoc, ...prev]);
    setSelectedDocId(localDoc.id);
    notify.success("Added to Brain Vault");
    if (payload.autoAnalyze) {
      void handleAnalyzeVaultDoc(
        { id: localDoc.id, name: localDoc.title, content: localDoc.content },
        { fromAutoAnalyze: true }
      );
    }
    return null;
  }

  async function handleAddTodoTask(payload: {
    title: string;
    due: string;
    priority: "high" | "medium" | "low";
  }) {
    const hasDue = payload.due.length > 0;
    let persistedId = createClientId("todo");

    if (supabaseConfigured && userEmail) {
      try {
        const res = await fetch("/api/tasks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            workspaceId: workspace.id,
            title: payload.title,
            dueDate: hasDue ? payload.due : null,
            priority: payload.priority,
            sourceSnippet: "Added manually in To-do",
            isAiSuggested: false,
          }),
        });
        if (res.ok) {
          const { task } = (await res.json()) as { task?: TaskRecord };
          if (task?.id) persistedId = task.id;
          router.refresh();
        }
      } catch {
        // Non-blocking fallback
      }
    }

    const newTask: ManagedGhostTask = {
      id: persistedId,
      workspaceId: workspace.id,
      sourceId: "manual-todo",
      title: payload.title,
      owner: null,
      due: hasDue ? payload.due : null,
      deadlineCertainty: hasDue ? "ambiguous" : "none",
      taskConfidence: "high",
      confidenceReason: "Added manually in To-do.",
      priority: payload.priority,
      sourcePhrase: "",
      status: "accepted",
      acceptedAt: formatShortTimestamp(),
      addedToCalendar: false,
      calendar: {
        startCol: 1,
        endCol: 1,
        keywords: payload.title.slice(0, 20),
        exactTime: hasDue ? payload.due : "Unscheduled",
      },
      provenance: {
        sourceId: "manual-todo",
        sourceTitle: "Manual task",
        sourceSender: "Manual",
        sourceChannelLabel: "Manual · To-do",
        sourcePhrase: "",
      },
    };

    updateWorkspaceTasks((list) => [newTask, ...list]);
    setSelectedTodoId(newTask.id);
    notify.success("Added to To-do");
  }

  async function handleDeleteTodoTask(taskId: string) {
    const target = workspaceManagedTasks.find((t) => t.id === taskId);
    const dbTaskId = target?.acceptedTaskId ?? taskId;

    updateWorkspaceTasks((list) => list.filter((t) => t.id !== taskId));
    setCompletedTaskIds((prev) =>
      prev.filter((id) => id !== taskId && id !== dbTaskId)
    );
    if (selectedTodoId === taskId) setSelectedTodoId("");

    if (supabaseConfigured && userEmail) {
      try {
        const requests: Promise<Response>[] = [];
        if (UUID_REGEX.test(dbTaskId)) {
          requests.push(
            fetch(`/api/tasks?id=${encodeURIComponent(dbTaskId)}`, {
              method: "DELETE",
            })
          );
        }
        if (UUID_REGEX.test(taskId)) {
          requests.push(
            fetch(`/api/ghost-tasks?id=${encodeURIComponent(taskId)}`, {
              method: "DELETE",
            })
          );
        }
        const results = await Promise.all(requests);
        if (results.some((r) => !r.ok)) {
          notify.error("Could not delete task from database.");
          return;
        }
        router.refresh();
      } catch {
        notify.error("Network error while deleting task.");
        return;
      }
    }
    notify.success("Task deleted");
  }

  function handleToggleCompleteTask(taskId: string) {
    const target = workspaceManagedTasks.find((t) => t.id === taskId);
    const dbTaskId = target?.acceptedTaskId ?? taskId;
    const willBeDone = !completedTaskIds.includes(taskId);
    setCompletedTaskIds((prev) =>
      willBeDone ? [...prev, taskId] : prev.filter((id) => id !== taskId)
    );
    if (supabaseConfigured && userEmail && UUID_REGEX.test(dbTaskId)) {
      void fetch("/api/tasks", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: dbTaskId,
          status: willBeDone ? "done" : "todo",
        }),
      })
        .then((res) => {
          if (res.ok) router.refresh();
        })
        .catch(() => {});
    }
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
        notify.success(`Created ${created.name} (preview)`);
        if (embedded) {
          setEmbeddedWorkspaceId(created.id);
          setLocalSection("incoming_threads");
        } else {
          router.push(buildWorkspacePath(created.name, "workspace"));
        }
      }
    });
  }

  async function handleSignOut() {
    if (!supabaseConfigured) {
      router.push("/");
      return;
    }
    const supabase = createClient();
    await supabase?.auth.signOut();
    router.push("/");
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
        id: "todo",
        section: "to_do",
        label: "To-do",
        count: openTodoCount,
        icon: CheckCircle2,
      },
      {
        id: "vault",
        section: "brain_vault",
        label: "Brain Vault",
        count: workspace.docs.length,
        icon: BookOpen,
      },
    ];

  // Global keyboard shortcuts (Cmd/Ctrl+K search, J/K navigate threads, E archive, C copy draft)
  useEffect(() => {
    if (embedded) return;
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
        createOpen ||
        addDocOpen ||
        addTaskOpen
      ) {
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key.toLowerCase();

      if ((key === "j" || key === "k") && filteredThreads.length > 0) {
        e.preventDefault();
        const idx = activeThread
          ? filteredThreads.findIndex((t) => t.id === activeThread.id)
          : -1;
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
            if (effectiveSection !== "incoming_threads") {
              navigateWorkspace(ws.name, "incoming_threads");
            }
          } else {
            navigateWorkspace(ws.name, "incoming_threads");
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
          navigateWorkspace(ws.name, "brain_vault");
        },
      });
    }
  }

  return (
    <div
      data-clarity-mask={!embedded ? "true" : undefined}
      style={embedded ? { zoom: 0.88 } : undefined}
      className={cn(
        "flex w-full flex-col bg-[#0b0c0f] text-foreground",
        embedded
          ? "h-[640px] overflow-hidden rounded-xl border border-white/[0.1] shadow-[0_32px_90px_rgba(0,0,0,0.65)] lg:h-[680px]"
          : "min-h-dvh lg:h-dvh lg:overflow-hidden"
      )}
    >
      {/* TOP SEALED WORKSPACE DOCK (Exact Hero Interactive App Chrome) */}
      <header
        className={cn(
          "z-30 flex shrink-0 items-center justify-between gap-3 border-b border-border bg-[#090a0d] px-4 py-2.5 sm:px-5",
          !embedded && "sticky top-0"
        )}
      >
        <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-2.5 overflow-x-auto">
          <Link
            href={buildWorkspacePath(workspace.name, "workspace")}
            onClick={(e) => {
              if (
                !e.metaKey &&
                !e.ctrlKey &&
                !e.shiftKey &&
                !e.altKey &&
                e.button === 0
              ) {
                e.preventDefault();
                navigateWorkspace(workspace.name, "incoming_threads");
              }
            }}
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
                  onClick={(e) => {
                    if (embedded) {
                      e.preventDefault();
                      if (!isActive) {
                        setEmbeddedWorkspaceId(ws.id);
                        setLocalSection("incoming_threads");
                      }
                      return;
                    }
                    if (!isActive) setSwitchingWorkspaceId(ws.id);
                  }}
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

            {embedded ? (
              <button
                type="button"
                aria-label="New workspace"
                className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md border border-transparent text-muted-foreground transition-colors duration-150 hover:border-border hover:bg-white/[0.04] hover:text-foreground"
              >
                <Plus className="size-3.5" strokeWidth={1.75} />
              </button>
            ) : (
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
            )}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2 font-mono text-[11px] text-muted-foreground">
          <button
            type="button"
            onClick={() => {
              if (!embedded) setCommandOpen(true);
            }}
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
            onClick={() => {
              if (!embedded) setSettingsOpen(true);
            }}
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
          {!embedded ? (
            <>
              <span className="hidden text-border sm:inline">·</span>
              <span className="rounded border border-border bg-white/[0.02] px-1.5 py-0.5 text-[10px]">
                {supabaseConfigured
                  ? geminiConfigured
                    ? "Live"
                    : "RLS"
                  : "Preview"}
              </span>
            </>
          ) : null}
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
              data-tour-target={item.id === "vault" ? "nav-vault" : undefined}
              href={buildWorkspacePath(workspace.name, item.section)}
              onClick={(e) => {
                if (
                  !e.metaKey &&
                  !e.ctrlKey &&
                  !e.shiftKey &&
                  !e.altKey &&
                  e.button === 0
                ) {
                  e.preventDefault();
                  navigateWorkspace(workspace.name, item.section);
                }
              }}
              className={cn(
                "press-tactile inline-flex h-8 items-center justify-center gap-1.5 rounded-md border px-2.5 text-xs transition-colors duration-150 sm:justify-start",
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
        {!embedded ? (
          <ResizeHandle
            label="Resize navigation sidebar"
            className="left-[var(--rail-w)]"
            valueNow={railWidth}
            valueMin={MIN_RAIL_WIDTH}
            valueMax={MAX_RAIL_WIDTH}
            onResizeDelta={(dx) =>
              setRailWidth((w) =>
                Math.max(
                  MIN_RAIL_WIDTH,
                  Math.min(MAX_RAIL_WIDTH, Math.round(w + dx))
                )
              )
            }
            onReset={() => setRailWidth(DEFAULT_RAIL_WIDTH)}
          />
        ) : null}
        {/* PANE 1: Slim Left Menu Rail (scrolls independently on lg:) */}
        <aside className="no-scrollbar hidden flex-col justify-between border-r border-border bg-[#090a0d] p-3 lg:flex lg:min-h-0 lg:overflow-y-auto">
          <nav
            aria-label="Workspace navigation"
            className="flex flex-col gap-1"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              const isThreadsItem = item.id === "threads";
              const isVaultItem = item.id === "vault";
              const href = buildWorkspacePath(workspace.name, item.section);

              return (
                <div key={item.id} className="flex flex-col gap-1">
                  <div
                    data-tour-target={isVaultItem ? "nav-vault" : undefined}
                    className={cn(
                      "press-tactile relative flex h-8 items-center justify-between gap-1 rounded-md px-2.5 text-xs transition-colors duration-150",
                      isActive
                        ? "bg-white/[0.08] font-medium text-foreground shadow-[inset_2px_0_0_0_#7c6bf0]"
                        : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground"
                    )}
                  >
                    <Link
                      href={href}
                      onClick={(e) => {
                        if (isThreadsItem) setThreadsDropdownOpen(true);
                        if (isVaultItem) setVaultDropdownOpen(true);
                        if (
                          !e.metaKey &&
                          !e.ctrlKey &&
                          !e.shiftKey &&
                          !e.altKey &&
                          e.button === 0
                        ) {
                          e.preventDefault();
                          navigateWorkspace(workspace.name, item.section);
                        }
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
                      ) : isVaultItem ? (
                        <button
                          type="button"
                          aria-label="Toggle Brain Vault documents list"
                          aria-expanded={vaultDropdownOpen}
                          onClick={() =>
                            setVaultDropdownOpen((prev) => !prev)
                          }
                          className="inline-flex size-4 cursor-pointer items-center justify-center rounded hover:text-foreground"
                        >
                          <ChevronDown
                            className={cn(
                              "size-3 transition-transform duration-150",
                              vaultDropdownOpen && "rotate-180"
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
                            thread.id === activeThread?.id;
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
                                if (effectiveSection !== "incoming_threads") {
                                  navigateWorkspace(
                                    workspace.name,
                                    "incoming_threads"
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

                  {/* Nested Brain Vault Dropdown (mirrors Incoming Threads search/filter/list) */}
                  {isVaultItem && vaultDropdownOpen ? (
                    <div className="ml-3.5 flex flex-col gap-1.5 border-l border-border pl-2">
                      <div className="flex flex-col gap-1">
                        <div className="relative flex items-center">
                          <Search
                            className="pointer-events-none absolute left-2 size-3 text-muted-foreground"
                            strokeWidth={1.6}
                          />
                          <input
                            type="search"
                            value={vaultSearch}
                            onChange={(e) => setVaultSearch(e.target.value)}
                            placeholder="Filter docs..."
                            aria-label="Filter Brain Vault documents"
                            className="h-6.5 w-full rounded border border-border bg-white/[0.02] pr-2 pl-6 text-[11px] text-foreground placeholder:text-muted-foreground/70 focus:border-white/20 focus:outline-none"
                          />
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-1 font-mono text-[9px]">
                          <div className="flex items-center gap-1">
                            {(
                              [
                                { id: "all", label: "All" },
                                { id: "active", label: "Active" },
                                { id: "review", label: "Review" },
                              ] as const
                            ).map((f) => (
                              <button
                                key={f.id}
                                type="button"
                                onClick={() => setVaultFilter(f.id)}
                                className={cn(
                                  "cursor-pointer rounded border px-1.5 py-0.5 transition-colors duration-150",
                                  vaultFilter === f.id
                                    ? "border-primary/40 bg-primary/12 text-foreground"
                                    : "border-transparent text-muted-foreground hover:text-foreground"
                                )}
                              >
                                {f.label}
                              </button>
                            ))}
                          </div>
                          {!embedded ? (
                            <button
                              type="button"
                              onClick={() => setAddDocOpen(true)}
                              className="inline-flex cursor-pointer items-center gap-0.5 rounded border border-border px-1.5 py-0.5 text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                            >
                              <Plus className="size-2.5" strokeWidth={1.8} />
                              <span>Add</span>
                            </button>
                          ) : null}
                        </div>
                      </div>

                      {filteredVaultDocs.length === 0 ? (
                        <div className="rounded-md border border-dashed border-border/80 px-2 py-3 text-center text-[11px] text-muted-foreground">
                          {vaultSearch || vaultFilter !== "all"
                            ? "No matching docs"
                            : "No Brain Vault docs"}
                        </div>
                      ) : (
                        filteredVaultDocs.map((doc) => {
                          const isSelected =
                            activeView === "vault" && doc.id === activeDoc?.id;
                          const docRules = workspaceVaultRules.filter(
                            (r) =>
                              r.sourceDocId === doc.id &&
                              r.reviewStatus !== "dismissed"
                          );
                          const activeRuleCount = docRules.filter(
                            (r) => r.isActive && r.reviewStatus === "approved"
                          ).length;
                          const pendingRuleCount =
                            docRules.length - activeRuleCount;

                          return (
                            <button
                              key={doc.id}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => {
                                setSelectedDocId(doc.id);
                                setVaultAnalyzeError(null);
                                setLinkedVaultRuleId(null);
                                if (effectiveSection !== "brain_vault") {
                                  navigateWorkspace(
                                    workspace.name,
                                    "brain_vault"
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
                                <span className="inline-flex min-w-0 items-center gap-1.5 truncate text-[11px] font-medium leading-tight">
                                  <FileText
                                    className="size-3 shrink-0 text-primary"
                                    strokeWidth={1.6}
                                  />
                                  <span className="truncate">{doc.name}</span>
                                </span>
                                {activeRuleCount > 0 ? (
                                  <span className="shrink-0 rounded border border-[#4cc38a]/35 bg-[#4cc38a]/10 px-1 py-px font-mono text-[9px] tabular-nums text-[#4cc38a]">
                                    {activeRuleCount}
                                  </span>
                                ) : pendingRuleCount > 0 ? (
                                  <span className="shrink-0 rounded border border-primary/35 bg-primary/10 px-1 py-px font-mono text-[9px] tabular-nums text-primary">
                                    {pendingRuleCount}
                                  </span>
                                ) : null}
                              </div>
                              <div className="flex items-center justify-between gap-1 font-mono text-[10px] text-muted-foreground">
                                <span className="truncate">
                                  {activeRuleCount > 0
                                    ? `${activeRuleCount} active`
                                    : pendingRuleCount > 0
                                      ? `${pendingRuleCount} to review`
                                      : "Not analyzed"}
                                </span>
                                <span className="shrink-0 text-[9px] text-muted-foreground/70">
                                  {doc.updated}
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

            {!embedded ? (
              <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-2.5">
                <Link
                  href={
                    process.env.NODE_ENV === "production"
                      ? getMarketingOrigin()
                      : "/"
                  }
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
            ) : null}
          </div>
        </aside>

        {/* VIEW 1: INCOMING THREADS (Resizable Split · Independent Panel Scrolling) */}
        {activeView === "threads" ? (
          <div
            key="view-threads"
            ref={splitContainerRef}
            className="animate-tab-enter relative grid grid-cols-1 lg:min-h-0 lg:grid-cols-[var(--split-left)_minmax(0,1fr)] lg:overflow-hidden"
            style={{ "--split-left": `${splitPct.threads}%` } as React.CSSProperties}
          >
            {!embedded ? (
              <ResizeHandle
                label="Resize threads and copilot panels"
                className="left-[var(--split-left)]"
                valueNow={Math.round(splitPct.threads)}
                valueMin={28}
                valueMax={72}
                onResizeDelta={handleInnerSplitDelta}
                onReset={handleResetInnerSplit}
              />
            ) : null}
            {/* PANE 2: Source Content + Workspace Context (scrolls independently on lg:) */}
            <div className="no-scrollbar flex flex-col justify-between gap-6 border-b border-border bg-[#0b0c0f] p-5 lg:min-h-0 lg:overflow-y-auto lg:border-r lg:border-b-0 lg:p-6">
              {!activeThread ? (
                <div className="flex flex-1 flex-col items-center justify-center gap-4 py-12 text-center">
                  <div className="flex size-10 items-center justify-center rounded-xl border border-border bg-white/[0.03]">
                    <ScanText className="size-4 text-primary" strokeWidth={1.6} />
                  </div>
                  <div className="flex max-w-xs flex-col gap-1">
                    <h2 className="text-sm font-medium text-foreground">
                      Your workspace is clean and ready
                    </h2>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      Paste an email, meeting notes, or message to extract Ghost
                      Tasks and draft grounded replies inside {workspace.name}.
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    data-tour-target="add-context"
                    onClick={() => {
                      setEditingCapture(null);
                      setCaptureError(null);
                      setCaptureDialogOpen(true);
                    }}
                    className="cta-bone h-8 gap-1.5 px-3.5 text-xs font-medium"
                  >
                    <Plus className="size-3.5" strokeWidth={1.8} />
                    <span>Add context</span>
                  </Button>
                </div>
              ) : (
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
                      onClick={() => void handleSaveThreadToVault(activeThread)}
                      title="Save this thread into Brain Vault as permanent workspace reference"
                      className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border border-border bg-white/[0.02] px-2 text-[11px] text-muted-foreground transition-colors duration-150 hover:border-primary/40 hover:text-foreground"
                    >
                      <BookOpen className="size-3" strokeWidth={1.6} />
                      <span>Save to Vault</span>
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

                    {!embedded && (activeManualCapture || !usePreviewDemoData) ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            const inferredType: ManualCaptureContentType =
                              activeManualCapture?.contentType ??
                              (activeThread.sourceChannel.type === "email"
                                ? "email"
                                : "other");
                            setEditingCapture({
                              sourceId: activeThread.id,
                              contentType: inferredType,
                              sourceTitle: activeThread.title,
                              rawText: activeThread.body,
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
                          aria-label="Delete context"
                          title="Delete context (accepted To-do tasks are preserved)"
                          onClick={() =>
                            void handleDeleteManualCapture(activeThread)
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
                      data-tour-target="add-context"
                      onClick={() => {
                        if (embedded) return;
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

                  <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-foreground/85">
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
              )}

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

                {activeDoc ? (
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
                      onClick={(e) => {
                        if (
                          !e.metaKey &&
                          !e.ctrlKey &&
                          !e.shiftKey &&
                          !e.altKey &&
                          e.button === 0
                        ) {
                          e.preventDefault();
                          navigateWorkspace(workspace.name, "brain_vault");
                        }
                      }}
                      className="shrink-0 font-mono text-[10px] text-muted-foreground transition-colors duration-150 hover:text-foreground"
                    >
                      Open vault
                    </Link>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                    <span>No Brain Vault documents yet.</span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCapture(null);
                        setCaptureError(null);
                        setCaptureDialogOpen(true);
                      }}
                      className="shrink-0 cursor-pointer font-mono text-[10px] text-primary hover:underline"
                    >
                      + Add context
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* PANE 3: Flex Column (2/3 Scrollable Ghost Tasks + Activity on top | 1/3 Bottom-docked Draft Composer) */}
            <div className="flex flex-col bg-[#111216] lg:h-full lg:min-h-0 lg:overflow-hidden">
              <div
                data-tour-target="ghost-tasks"
                className="no-scrollbar flex min-h-0 flex-1 flex-col gap-2.5 p-4 lg:basis-2/3 lg:overflow-y-auto lg:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 text-xs font-medium text-foreground">
                    <ScanText
                      className="size-3.5 text-primary"
                      strokeWidth={1.6}
                    />
                    <span>Ghost Tasks</span>
                    {activeManualCapture?.extractionMode ===
                      "preview_deterministic" ? (
                      <span className="rounded border border-border bg-white/[0.02] px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground">
                        Preview analyzer
                      </span>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-2">
                    {dismissedThreadTaskCount > 0 ? (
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
                        key={`${workspace.id}-${activeThread?.id ?? "empty"}-tasks`}
                        className="animate-pane-enter flex flex-col gap-2"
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
                              isLinked={linkedTaskId === task.id}
                              duplicateTask={dup}
                              onHighlight={(id) => setLinkedTaskId(id)}
                              onReviewEvidence={(id) => handleFocusSourcePhrase(id)}
                              onAccept={(id) => void handleAcceptGhostTask(id)}
                              onUnaccept={(id) => handleUnacceptGhostTask(id)}
                              onSaveEdit={handleSaveEditedGhostTask}
                              onDismiss={handleDismissGhostTask}
                              onRestore={handleRestoreGhostTask}
                              onViewDuplicateInTodo={() =>
                                navigateWorkspace(workspace.name, "to_do")
                              }
                              disableEdit={embedded}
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
              </div>

              {/* Milestone 3: Bottom-Docked Usable Draft Composer */}
              <DraftComposer
                silent={embedded}
                disableExpand={embedded}
                workspaceId={workspace.id}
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
                appliedVaultRules={
                  activeThread && appliedDraftRulesByThread[activeThread.id]
                    ? appliedDraftRulesByThread[activeThread.id]
                    : activeThread
                      ? rankRelevantVaultRules(
                          workspaceVaultRules,
                          `${activeThread.title} ${activeThread.body}`,
                          "email_drafts",
                          6
                        ).map((r) => ({
                          id: r.id,
                          title: r.title,
                          ruleType: r.ruleType,
                          sourceDocId: r.sourceDocId,
                          sourceDocName: r.sourceDocName ?? null,
                        }))
                      : []
                }
                onChangeDraft={(next) => {
                  setDraftText(next);
                  if (activeDraftReady && activeThread) {
                    setDraftReadyByThread((prev) => ({
                      ...prev,
                      [activeThread.id]: false,
                    }));
                  }
                }}
                onChangeTone={(nextTone) => setComposerTone(nextTone)}
                onRegenerate={(inst, toneOverride, senderSig) =>
                  void handleRegenerateDraft(inst, toneOverride, senderSig)
                }
                onMarkReady={handleMarkDraftReady}
                onOpenVaultDoc={(docId) => {
                  setSelectedDocId(docId);
                  navigateWorkspace(workspace.name, "brain_vault");
                }}
                onOpenVaultRule={(docId, ruleId) => {
                  setSelectedDocId(docId);
                  setLinkedVaultRuleId(ruleId);
                  navigateWorkspace(workspace.name, "brain_vault");
                }}
                onCopySuccess={() => {
                  if (activeThread) {
                    logActivity(activeThread.id, "Draft copied to clipboard");
                  }
                }}
              />
            </div>
          </div>
        ) : null}

        {/* VIEW 2: BRAIN VAULT (3-Pane: Left Rail Doc List | Center Document Viewer | Right Workspace Rules & SOPs) */}
        {activeView === "vault" ? (
          <div
            key="view-vault"
            ref={splitContainerRef}
            className="animate-tab-enter relative grid grid-cols-1 lg:min-h-0 lg:grid-cols-[var(--split-left)_minmax(0,1fr)] lg:overflow-hidden"
            style={{ "--split-left": `${splitPct.vault}%` } as React.CSSProperties}
          >
            {!embedded ? (
              <ResizeHandle
                label="Resize Brain Vault document and rules panels"
                className="left-[var(--split-left)]"
                valueNow={Math.round(splitPct.vault)}
                valueMin={28}
                valueMax={72}
                onResizeDelta={handleInnerSplitDelta}
                onReset={handleResetInnerSplit}
              />
            ) : null}

            {/* CENTER PANE: Selected Brain Vault Document Viewer */}
            <div className="flex flex-col justify-between gap-4 border-b border-border bg-[#0b0c0f] p-5 lg:min-h-0 lg:overflow-hidden lg:border-r lg:border-b-0 lg:p-6">
              {activeDoc ? (
                <div className="flex min-h-0 flex-1 flex-col gap-4">
                  <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <h1 className="truncate font-mono text-sm font-medium text-foreground">
                        {activeDoc.name}
                      </h1>
                      <span className="text-xs text-muted-foreground">
                        Voice profile: {workspace.tone} · Updated{" "}
                        {activeDoc.updated}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="rounded border border-[#4cc38a]/35 bg-[#4cc38a]/10 px-2 py-0.5 font-mono text-[10px] text-[#4cc38a]">
                        Workspace only
                      </span>
                      {!embedded ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setEditingVaultDoc({
                              id: activeDoc.id,
                              title: activeDoc.name,
                              content: activeDoc.content,
                            });
                            setAddDocOpen(true);
                          }}
                          className="h-7 gap-1 px-2 text-[11px]"
                        >
                          <Pencil className="size-3" strokeWidth={1.6} />
                          <span>Edit &amp; re-analyze</span>
                        </Button>
                      ) : null}
                      {!embedded ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          data-tour-target="vault-add-doc"
                          onClick={() => {
                            setEditingVaultDoc(null);
                            setAddDocOpen(true);
                          }}
                          className="h-7 gap-1 px-2 text-[11px]"
                        >
                          <Plus className="size-3" strokeWidth={1.8} />
                          <span>Add doc</span>
                        </Button>
                      ) : null}
                      {!embedded ? (
                        <button
                          type="button"
                          aria-label={`Delete ${activeDoc.name}`}
                          title="Delete from Brain Vault"
                          onClick={() => void handleDeleteVaultDoc(activeDoc.id)}
                          className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md border border-border bg-white/[0.02] text-muted-foreground transition-colors duration-150 hover:border-destructive/40 hover:text-destructive"
                        >
                          <Trash2 className="size-3.5" strokeWidth={1.6} />
                        </button>
                      ) : null}
                    </div>
                  </div>

                  <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto pr-1">
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/85">
                      {activeDocSegments.map((seg, idx) =>
                        seg.ruleId ? (
                          <span
                            key={`${seg.ruleId}-${idx}`}
                            ref={(el) => {
                              if (seg.ruleId) {
                                vaultHighlightRefs.current[seg.ruleId] = el;
                              }
                            }}
                            onMouseEnter={() =>
                              setLinkedVaultRuleId(seg.ruleId ?? null)
                            }
                            onMouseLeave={() => setLinkedVaultRuleId(null)}
                            className={cn(
                              "cursor-pointer rounded px-0.5 transition-colors duration-150",
                              linkedVaultRuleId === seg.ruleId
                                ? "bg-primary/25 text-foreground ring-1 ring-primary/50"
                                : "bg-primary/10 text-foreground/95 hover:bg-primary/20"
                            )}
                          >
                            {seg.text}
                          </span>
                        ) : (
                          <span key={`plain-${idx}`}>{seg.text}</span>
                        )
                      )}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center gap-3 py-12 text-center text-xs text-muted-foreground">
                  <BookOpen
                    className="size-5 text-muted-foreground/60"
                    strokeWidth={1.5}
                  />
                  <span>
                    No Brain Vault document selected in {workspace.name}.
                  </span>
                  {!embedded ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      data-tour-target="vault-add-doc"
                      onClick={() => setAddDocOpen(true)}
                      className="h-7 gap-1 px-2.5 text-[11px]"
                    >
                      <Plus className="size-3" strokeWidth={1.8} />
                      <span>Add document</span>
                    </Button>
                  ) : null}
                </div>
              )}

              <div className="flex shrink-0 items-center justify-between gap-2 rounded-lg border border-border bg-white/[0.02] px-3.5 py-2.5 text-xs text-muted-foreground">
                <span>
                  Approved rules apply strictly inside{" "}
                  <span className="text-foreground">{workspace.name}</span>.
                </span>
                <Link
                  href={buildWorkspacePath(workspace.name, "incoming_threads")}
                  onClick={(e) => {
                    if (
                      !e.metaKey &&
                      !e.ctrlKey &&
                      !e.shiftKey &&
                      !e.altKey &&
                      e.button === 0
                    ) {
                      e.preventDefault();
                      navigateWorkspace(workspace.name, "incoming_threads");
                    }
                  }}
                  className="inline-flex shrink-0 items-center gap-1 font-medium text-foreground transition-colors hover:text-primary"
                >
                  <span>View threads</span>
                  <ArrowUpRight className="size-3.5" strokeWidth={1.6} />
                </Link>
              </div>
            </div>

            {/* RIGHT PANE: AI-Inferred Workspace Rules & SOPs */}
            <VaultRulesPanel
              docId={activeDoc?.id ?? null}
              docName={activeDoc?.name ?? null}
              rules={activeDocRules}
              conflicts={workspaceRuleConflicts}
              isAnalyzing={Boolean(activeDoc && analyzingDocId === activeDoc.id)}
              analyzeError={vaultAnalyzeError}
              highlightedRuleId={linkedVaultRuleId}
              onHighlightRule={setLinkedVaultRuleId}
              onFocusSnippet={handleFocusVaultRuleSnippet}
              onAnalyze={() => {
                if (activeDoc) void handleAnalyzeVaultDoc(activeDoc);
              }}
              onToggleActive={handleToggleVaultRuleActive}
              onSaveEdit={handleEditVaultRule}
              onDismiss={handleDismissVaultRule}
              onRestore={handleRestoreVaultRule}
              onDelete={(ruleId) => void handleDeleteVaultRule(ruleId)}
              disabled={embedded}
            />
          </div>
        ) : null}

        {/* VIEW 3: TO-DO (Resizable Split · Floating Month Calendar Toggle) */}
        {activeView === "todo" ? (
          <div
            key="view-todo"
            ref={splitContainerRef}
            className="animate-tab-enter relative grid grid-cols-1 lg:min-h-0 lg:grid-cols-[var(--split-left)_minmax(0,1fr)] lg:overflow-hidden"
            style={{ "--split-left": `${splitPct.todo}%` } as React.CSSProperties}
          >
            {!embedded ? (
              <ResizeHandle
                label="Resize to-do list and detail panels"
                className="left-[var(--split-left)]"
                valueNow={Math.round(splitPct.todo)}
                valueMin={28}
                valueMax={72}
                onResizeDelta={handleInnerSplitDelta}
                onReset={handleResetInnerSplit}
              />
            ) : null}
            <div
              data-tour-target="todo-workspace"
              className="relative flex flex-col gap-4 border-b border-border bg-[#0b0c0f] p-5 lg:min-h-0 lg:overflow-hidden lg:border-r lg:border-b-0 lg:p-6"
            >
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-foreground">
                    {todoCalendarOpen ? "To-do calendar" : "To-do"}
                  </span>
                  <span className="font-mono text-[10px] tabular-nums text-muted-foreground">
                    {doneTodoCount}/{allWorkspaceEntries.length} done
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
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

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (!embedded) setAddTaskOpen(true);
                    }}
                    className="h-7 gap-1 px-2.5 text-[11px]"
                  >
                    <Plus className="size-3" strokeWidth={1.8} />
                    <span>Add task</span>
                  </Button>
                </div>
              </div>

              <div className="relative min-h-[420px] flex-1 lg:min-h-0">
                {/* To-do List layer (cross-fades smoothly with Calendar) */}
                <div
                  aria-hidden={todoCalendarOpen}
                  className={cn(
                    "no-scrollbar absolute inset-0 flex flex-col gap-2 overflow-y-auto pb-14 transition-opacity duration-200 ease-out",
                    todoCalendarOpen
                      ? "pointer-events-none opacity-0"
                      : "opacity-100"
                  )}
                >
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
                              <span className="inline-flex min-w-0 items-center gap-1 truncate font-mono text-[10px] text-muted-foreground">
                                <span className="truncate">
                                  {entry.sender} · {entry.exactTime}
                                </span>
                                <span>·</span>
                                <span
                                  className={cn(
                                    "shrink-0",
                                    entry.priority === "high"
                                      ? "text-red-400"
                                      : entry.priority === "medium"
                                        ? "text-orange-400"
                                        : "text-yellow-400"
                                  )}
                                >
                                  {entry.priority}
                                </span>
                              </span>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <span className="font-mono text-[10px] text-muted-foreground">
                              {entry.due}
                            </span>
                            <button
                              type="button"
                              aria-label={`Delete task ${entry.title}`}
                              title="Delete task"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteTodoTask(entry.id);
                              }}
                              className="inline-flex size-6 cursor-pointer items-center justify-center rounded border border-transparent text-muted-foreground/70 transition-colors duration-150 hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
                            >
                              <Trash2 className="size-3" strokeWidth={1.6} />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Month Calendar overlay (fades in on open, fades out cleanly on close) */}
                <div
                  aria-hidden={!todoCalendarOpen}
                  className={cn(
                    "absolute inset-0 flex flex-col transition-opacity duration-200 ease-out",
                    todoCalendarOpen
                      ? "opacity-100"
                      : "pointer-events-none opacity-0"
                  )}
                >
                  <TodoMonthCalendar
                    entries={visibleTodoEntries.map((entry) => ({
                      id: entry.id,
                      title: entry.title,
                      due: entry.due,
                      normalizedDueIso: entry.normalizedDueIso,
                      exactTime: entry.exactTime,
                      endCol: entry.endCol,
                      done: completedTaskIds.includes(entry.id),
                    }))}
                    activeTodoId={activeTodoEntry?.id}
                    onSelectTodo={(id) => setSelectedTodoId(id)}
                  />
                </div>
              </div>

              {/* Floating circular Calendar / List toggle button (bottom-right of To-do center pane) */}
              <button
                type="button"
                aria-label={
                  todoCalendarOpen
                    ? "Back to To-do list"
                    : "Open deadline month calendar"
                }
                aria-pressed={todoCalendarOpen}
                title={
                  todoCalendarOpen
                    ? "Back to To-do list"
                    : "View deadlines on month calendar"
                }
                onClick={() => setTodoCalendarOpen((prev) => !prev)}
                className={cn(
                  "absolute right-5 bottom-5 z-20 inline-flex size-10 cursor-pointer items-center justify-center rounded-full border shadow-[0_8px_24px_rgba(0,0,0,0.55)] transition-[border-color,background-color,color,box-shadow] duration-200 ease-out hover:border-primary/65 hover:bg-primary/20 hover:text-primary hover:shadow-[0_8px_26px_rgba(154,119,255,0.28)] active:scale-95",
                  todoCalendarOpen
                    ? "border-primary/60 bg-primary/20 text-primary"
                    : "border-white/[0.14] bg-[#14151c] text-foreground/90"
                )}
              >
                {todoCalendarOpen ? (
                  <ListTodo className="size-4" strokeWidth={1.75} />
                ) : (
                  <Calendar className="size-4" strokeWidth={1.75} />
                )}
              </button>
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

                    <div className="flex shrink-0 items-center gap-1.5">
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

                      <button
                        type="button"
                        aria-label="Delete task"
                        title="Delete task"
                        onClick={() => handleDeleteTodoTask(activeTodoEntry.id)}
                        className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md border border-border bg-white/[0.02] text-muted-foreground transition-colors duration-150 hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" strokeWidth={1.6} />
                      </button>
                    </div>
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
                    <div className="flex flex-col gap-1 rounded-lg border border-border bg-[#0b0c0f] p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] text-muted-foreground">
                          {activeTodoEntry.triggeredByRuleTitle
                            ? activeTodoEntry.taskOrigin === "sop_inferred"
                              ? "Triggered by Brain Vault SOP"
                              : "Routed by Brain Vault rule"
                            : "Linked Brain Vault doc"}
                        </span>
                        {activeTodoEntry.owner ? (
                          <span className="rounded border border-primary/30 bg-primary/10 px-1.5 py-px font-mono text-[9px] text-primary">
                            Owner: {activeTodoEntry.owner}
                          </span>
                        ) : null}
                      </div>
                      <span className="font-mono text-xs text-foreground">
                        {activeTodoEntry.vaultDoc}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {activeTodoEntry.vaultExcerpt}
                      </span>
                      {activeTodoEntry.triggeredByRuleId ? (
                        <button
                          type="button"
                          onClick={() => {
                            const matchedRule = workspaceVaultRules.find(
                              (r) => r.id === activeTodoEntry.triggeredByRuleId
                            );
                            if (matchedRule) {
                              setSelectedDocId(matchedRule.sourceDocId);
                              setLinkedVaultRuleId(matchedRule.id);
                            }
                            navigateWorkspace(workspace.name, "brain_vault");
                          }}
                          className="mt-1 inline-flex w-fit cursor-pointer items-center gap-1 font-mono text-[10px] text-primary hover:underline"
                        >
                          <span>Inspect rule in Brain Vault</span>
                          <ArrowUpRight className="size-3" strokeWidth={1.6} />
                        </button>
                      ) : null}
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
                      navigateWorkspace(workspace.name, "incoming_threads");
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
          notify.success(`AI behavior set to ${next}`);
        }}
        onReplayTour={embedded ? undefined : handleReplayTour}
        onDeleteWorkspace={
          embedded
            ? undefined
            : async () => {
                const targetId = workspace.id;
                const targetName = workspace.name;
                if (supabaseConfigured && userEmail && UUID_REGEX.test(targetId)) {
                  const res = await fetch(
                    `/api/workspaces?id=${encodeURIComponent(targetId)}`,
                    { method: "DELETE" }
                  );
                  if (!res.ok) {
                    const err = (await res.json().catch(() => ({}))) as {
                      error?: string;
                    };
                    notify.error(err.error ?? "Failed to delete workspace");
                    return;
                  }
                }

                const remaining = workspaces.filter((w) => w.id !== targetId);
                setWorkspaces(remaining);
                setKnowledge((prev) =>
                  prev.filter((k) => k.workspace_id !== targetId)
                );
                setSettingsOpen(false);
                notify.success(`Deleted workspace "${targetName}"`);

                if (remaining.length > 0) {
                  router.push(
                    buildWorkspacePath(remaining[0]!.name, "incoming_threads")
                  );
                } else {
                  router.push("/");
                }
                router.refresh();
              }
        }
      />

      {/* Quick-add & edit dialogs for Brain Vault and To-do */}
      <AddVaultDocDialog
        open={addDocOpen}
        onOpenChange={(open) => {
          setAddDocOpen(open);
          if (!open) setEditingVaultDoc(null);
        }}
        workspaceName={workspace.name}
        editingDoc={editingVaultDoc}
        onAddDoc={handleAddVaultDoc}
        onIngestFile={handleIngestVaultFile}
        onIngestUrl={handleIngestVaultUrl}
      />
      <AddTodoTaskDialog
        open={addTaskOpen}
        onOpenChange={setAddTaskOpen}
        workspaceName={workspace.name}
        onAddTask={handleAddTodoTask}
      />

      {/* Lightweight 5-step Workspace Onboarding Spotlight Tour (disabled in embedded demo) */}
      {!embedded ? (
        <WorkspaceOnboardingTour
          open={tourOpen}
          stepIndex={tourStep}
          currentView={activeView}
          onStepChange={handleTourStepChange}
          onComplete={handleFinishTour}
          onSkip={handleFinishTour}
        />
      ) : null}

      {/* Isolated workspace switch loading overlay (appears only if switch exceeds 150ms) */}
      {showSwitchLoader ? (
        <div className="animate-pane-fade-only fixed inset-0 z-50">
          <OmnexLoadingScreen />
        </div>
      ) : null}
    </div>
  );
}
