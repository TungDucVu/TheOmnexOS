import type { PreviewGhostTask, PreviewThread } from "@/lib/sample-data";

export const MAX_CAPTURE_CHARS = 20_000;
export const MIN_CAPTURE_CHARS = 10;

export type TaskConfidence = "high" | "medium" | "needs_review";

export type DeadlineCertainty =
  | "explicit_datetime"
  | "date_only"
  | "ambiguous"
  | "none";

export type GhostTaskStatus = "pending" | "accepted" | "dismissed";

export type DismissReason =
  | "not_a_task"
  | "already_done"
  | "duplicate"
  | "not_mine";

export const DISMISS_REASON_LABELS: Record<DismissReason, string> = {
  not_a_task: "Not a task",
  already_done: "Already done",
  duplicate: "Duplicate",
  not_mine: "Not mine",
};

export const CONFIDENCE_META: Record<
  TaskConfidence,
  { label: string; description: string }
> = {
  high: {
    label: "High confidence",
    description: "Explicit action and clear commitment stated in source text.",
  },
  medium: {
    label: "Medium confidence",
    description: "Action mentioned, but owner or intent is partly implicit.",
  },
  needs_review: {
    label: "Needs review",
    description: "Inferred from surrounding context without a direct request.",
  },
};

export const DEADLINE_CERTAINTY_META: Record<
  DeadlineCertainty,
  { label: string; needsConfirmation: boolean }
> = {
  explicit_datetime: { label: "Exact time stated", needsConfirmation: false },
  date_only: { label: "Date only · confirm time", needsConfirmation: true },
  ambiguous: { label: "Deadline needs confirmation", needsConfirmation: true },
  none: { label: "No deadline stated", needsConfirmation: false },
};

export type ManualCaptureContentType =
  | "email"
  | "meeting_notes"
  | "message"
  | "other";

export type CaptureLifecycleState =
  | "draft"
  | "processing"
  | "reviewed"
  | "completed"
  | "failed";

export type ExtractionOutcome =
  | "completed_with_tasks"
  | "completed_no_tasks"
  | "failed";

export interface TaskProvenance {
  sourceId: string;
  sourceTitle: string;
  sourceSender: string;
  sourceChannelLabel: string;
  sourcePhrase: string;
  sourceDeleted?: boolean;
}

export interface ManagedGhostTask {
  id: string;
  workspaceId: string;
  sourceId: string;
  title: string;
  owner: string | null;
  due: string | null;
  deadlineCertainty: DeadlineCertainty;
  taskConfidence: TaskConfidence;
  confidenceReason: string;
  priority: "high" | "medium" | "low";
  sourcePhrase: string;
  status: GhostTaskStatus;
  dismissReason?: DismissReason;
  dismissedAt?: string;
  acceptedAt?: string;
  userEdited?: boolean;
  addedToCalendar?: boolean;
  calendar: {
    startCol: number;
    endCol: number;
    keywords: string;
    exactTime: string;
  };
  provenance: TaskProvenance;
}

export interface ActivityLogEntry {
  id: string;
  workspaceId: string;
  sourceId: string;
  text: string;
  timestamp: string;
}

export interface ManualCaptureThread extends PreviewThread {
  isManualCapture: true;
  contentType: ManualCaptureContentType;
  lifecycleState: CaptureLifecycleState;
  extractionOutcome: ExtractionOutcome;
  extractionMode: "live_ai" | "preview_deterministic";
  extractionError?: string;
  createdAt: string;
}

export function formatShortTimestamp(date = new Date()): string {
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

let clientIdCounter = 0;
export function createClientId(prefix: string): string {
  clientIdCounter += 1;
  return `${prefix}-${Date.now()}-${clientIdCounter}`;
}

let draftStreamTimer: ReturnType<typeof setInterval> | null = null;
export function clearDraftStreamTimer() {
  if (draftStreamTimer) {
    clearInterval(draftStreamTimer);
    draftStreamTimer = null;
  }
}

export function startDraftStreamTimer(onTick: () => boolean, intervalMs = 14) {
  clearDraftStreamTimer();
  draftStreamTimer = setInterval(() => {
    const done = onTick();
    if (done) clearDraftStreamTimer();
  }, intervalMs);
}

export function normalizeTaskKey(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenOverlapRatio(a: string, b: string): number {
  const tokensA = new Set(
    normalizeTaskKey(a)
      .split(" ")
      .filter((t) => t.length > 2)
  );
  const tokensB = new Set(
    normalizeTaskKey(b)
      .split(" ")
      .filter((t) => t.length > 2)
  );
  if (tokensA.size === 0 || tokensB.size === 0) return 0;
  let shared = 0;
  for (const token of tokensA) {
    if (tokensB.has(token)) shared += 1;
  }
  return shared / Math.min(tokensA.size, tokensB.size);
}

/**
 * Checks whether a candidate Ghost Task closely matches an already accepted
 * open task in the same workspace.
 */
export function findDuplicateTask(
  candidate: Pick<ManagedGhostTask, "id" | "title">,
  existingTasks: ManagedGhostTask[]
): ManagedGhostTask | null {
  const normCandidate = normalizeTaskKey(candidate.title);
  if (!normCandidate) return null;

  for (const task of existingTasks) {
    if (task.id === candidate.id) continue;
    if (task.status !== "accepted") continue;
    const normExisting = normalizeTaskKey(task.title);
    if (
      normExisting === normCandidate ||
      tokenOverlapRatio(normCandidate, normExisting) >= 0.72
    ) {
      return task;
    }
  }
  return null;
}

/**
 * Infers separated Task Confidence and Deadline Certainty for preview/sample tasks.
 */
export function buildManagedTaskFromPreview(
  task: PreviewGhostTask,
  workspaceId: string,
  thread: PreviewThread
): ManagedGhostTask {
  const hasExplicitClock = /\b(\d{1,2}(:\d{2})?\s?(am|pm)|noon|midnight|\d{1,2}:\d{2})\b/i.test(
    `${task.due} ${task.sourcePhrase}`
  );
  const hasSpecificDay = /\b(mon(day)?|tue(sday)?|wed(nesday)?|thu(rsday)?|fri(day)?|sat(urday)?|sun(day)?|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b/i.test(
    `${task.due} ${task.sourcePhrase}`
  );

  let deadlineCertainty: DeadlineCertainty;
  if (task.dueType === "explicit" && hasExplicitClock) {
    deadlineCertainty = "explicit_datetime";
  } else if (hasSpecificDay && !hasExplicitClock) {
    deadlineCertainty = "date_only";
  } else if (task.due && task.due.trim()) {
    deadlineCertainty = "ambiguous";
  } else {
    deadlineCertainty = "none";
  }

  const hasDirectVerb =
    /\b(please|send|share|export|confirm|schedule|deliver|review|verify|prepare|follow up|sign)\b/i.test(
      task.sourcePhrase
    );

  const taskConfidence: TaskConfidence = hasDirectVerb
    ? "high"
    : task.priority === "high"
      ? "medium"
      : "needs_review";

  const confidenceReason =
    taskConfidence === "high"
      ? "Direct action request identified verbatim in the message."
      : taskConfidence === "medium"
        ? "Action implied by context; confirm owner before scheduling."
        : "Inferred follow-up from surrounding notes; verify if needed.";

  return {
    id: task.id,
    workspaceId,
    sourceId: thread.id,
    title: task.title,
    owner: null,
    due: task.due || null,
    deadlineCertainty,
    taskConfidence,
    confidenceReason,
    priority: task.priority,
    sourcePhrase: task.sourcePhrase,
    status: "pending",
    addedToCalendar: false,
    calendar: task.calendar,
    provenance: {
      sourceId: thread.id,
      sourceTitle: thread.title,
      sourceSender: thread.sender,
      sourceChannelLabel: thread.sourceChannel.label,
      sourcePhrase: task.sourcePhrase,
    },
  };
}

/**
 * Auto-detects content type when the user leaves it unselected in Manual Capture.
 */
export function autoDetectContentType(rawText: string): ManualCaptureContentType {
  const sample = rawText.trim();
  if (
    /^(subject:|from:|hi\s+\w+|hello\s+\w+|dear\s+\w+)/im.test(sample) ||
    /(best regards|thanks,|cheers,|sincerely,)/i.test(sample)
  ) {
    return "email";
  }
  if (
    /(meeting notes|action items|attendees|takeaways|agenda|sync notes|call notes)/i.test(
      sample
    ) ||
    (/^[-*•]\s+/m.test(sample) && sample.split("\n").length >= 3)
  ) {
    return "meeting_notes";
  }
  if (sample.length < 360 && !sample.includes("\n\n")) {
    return "message";
  }
  return "other";
}

const COMMITMENT_PATTERNS = [
  /\b(please|pls)\s+([a-z]+)/i,
  /\b(need to|needs to|have to|should|must|will|let's|lets)\s+([a-z]+)/i,
  /\b(send|share|schedule|confirm|verify|review|prepare|deliver|update|finalize|follow up|draft|export|approve|check|book|submit|complete)\b/i,
  /\b(action item|todo|to-do|follow-up|deadline|by\s+(mon|tue|wed|thu|fri|sat|sun|tomorrow|friday|monday|eod|end of))/i,
];

function extractDeadlineFromSentence(sentence: string): {
  due: string | null;
  certainty: DeadlineCertainty;
  startCol: number;
  endCol: number;
  exactTime: string;
} {
  // Explicit day + time (e.g. "Thursday 3 PM", "Friday at 2:30pm", "Fri noon")
  const explicitMatch = sentence.match(
    /\b((?:mon|tue|wed|thu|fri|sat|sun)(?:day)?|tomorrow|today)\s*(?:at\s+)?(\d{1,2}(?::\d{2})?\s*(?:am|pm)|noon|midnight)\b/i
  );
  if (explicitMatch) {
    const dayRaw = explicitMatch[1];
    const timeRaw = explicitMatch[2];
    const col = dayToCol(dayRaw);
    return {
      due: `${capitalize(dayRaw)}, ${timeRaw}`,
      certainty: "explicit_datetime",
      startCol: col,
      endCol: col,
      exactTime: `${capitalize(dayRaw.slice(0, 3))} ${timeRaw}`,
    };
  }

  // Date only (e.g. "by Friday", "next Monday", "before Thursday")
  const dayOnlyMatch = sentence.match(
    /\b(?:by|before|on|next)\s+((?:mon|tue|wed|thu|fri|sat|sun)(?:day)?)\b/i
  );
  if (dayOnlyMatch) {
    const dayRaw = dayOnlyMatch[1];
    const col = dayToCol(dayRaw);
    return {
      due: capitalize(dayRaw),
      certainty: "date_only",
      startCol: Math.max(1, col - 1),
      endCol: col,
      exactTime: `${capitalize(dayRaw.slice(0, 3))} · Time unconfirmed`,
    };
  }

  // Ambiguous relative deadlines ("tomorrow afternoon", "next week", "soon", "EOD", "before launch")
  const ambiguousMatch = sentence.match(
    /\b(tomorrow\s+(?:morning|afternoon|evening)|tomorrow|next\s+week|this\s+week|end\s+of\s+(?:day|week)|eod|eow|before\s+(?:the\s+)?launch|asap|soon)\b/i
  );
  if (ambiguousMatch) {
    const phrase = ambiguousMatch[1];
    return {
      due: capitalize(phrase),
      certainty: "ambiguous",
      startCol: 2,
      endCol: 4,
      exactTime: `${capitalize(phrase)} · Needs confirmation`,
    };
  }

  return {
    due: null,
    certainty: "none",
    startCol: 1,
    endCol: 2,
    exactTime: "No deadline stated",
  };
}

function dayToCol(day: string): number {
  const lower = day.toLowerCase();
  if (lower.startsWith("mon")) return 1;
  if (lower.startsWith("tue")) return 2;
  if (lower.startsWith("wed")) return 3;
  if (lower.startsWith("thu")) return 4;
  if (lower.startsWith("fri")) return 5;
  if (lower.startsWith("tom")) return 2;
  return 3;
}

function capitalize(str: string): string {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function buildCleanTaskTitle(sentence: string): string {
  let cleaned = sentence
    .replace(/^[-*•\d.)\s]+/, "")
    .replace(/^(hi|hello|hey)\s+[a-z]+[,!:\s]+/i, "")
    .replace(/^(also|and|then|please|pls|can you|could you|we need to|let's|lets)\s+/i, "")
    .replace(/[.!?]+$/, "")
    .trim();

  if (cleaned.length > 78) {
    cleaned = `${cleaned.slice(0, 75).trim()}...`;
  }
  return capitalize(cleaned);
}

/**
 * Honest, deterministic preview analyzer for dev/sandbox mode when Gemini is not configured.
 * Never invents owners or deadlines, and always preserves the exact verbatim sourcePhrase.
 */
export function extractGhostTasksDeterministic(params: {
  rawText: string;
  workspaceId: string;
  sourceId: string;
  sourceTitle: string;
  sourceSender: string;
  sourceChannelLabel: string;
}): ManagedGhostTask[] {
  const { rawText, workspaceId, sourceId, sourceTitle, sourceSender, sourceChannelLabel } =
    params;

  // Split into meaningful clauses/sentences while preserving exact substring matches
  const chunks = rawText
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 12);

  const extracted: ManagedGhostTask[] = [];
  const seenKeys = new Set<string>();

  for (let idx = 0; idx < chunks.length; idx++) {
    const sentence = chunks[idx];
    const hasCommitment = COMMITMENT_PATTERNS.some((re) => re.test(sentence));
    if (!hasCommitment) continue;

    const title = buildCleanTaskTitle(sentence);
    const key = normalizeTaskKey(title);
    if (!key || seenKeys.has(key)) continue;
    seenKeys.add(key);

    const deadline = extractDeadlineFromSentence(sentence);

    // Owner extraction ONLY if explicitly named with "@Name" or "Name to <verb>" / "Owner: Name"
    const ownerMatch =
      sentence.match(/(?:owner|assignee):\s*([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/) ??
      sentence.match(/@([a-zA-Z0-9_-]+)/);
    const owner = ownerMatch ? ownerMatch[1] : null;

    const isDirect =
      /\b(please|send|share|schedule|deliver|confirm|verify|finalize|submit|approve|action item)\b/i.test(
        sentence
      );
    const isTentative = /\b(maybe|might|could|if possible|let's think|consider)\b/i.test(
      sentence
    );

    const taskConfidence: TaskConfidence = isTentative
      ? "needs_review"
      : isDirect
        ? "high"
        : "medium";

    const confidenceReason =
      taskConfidence === "high"
        ? "Explicit action verb detected directly in the captured text."
        : taskConfidence === "medium"
          ? "Action or follow-up detected, but owner or scope should be confirmed."
          : "Tentative language detected; confirm whether this is a real commitment.";

    const priority: "high" | "medium" | "low" =
      /\b(urgent|asap|today|tomorrow|immediately|critical|client)\b/i.test(
        sentence
      ) || deadline.certainty === "explicit_datetime"
        ? "high"
        : deadline.certainty !== "none"
          ? "medium"
          : "low";

    extracted.push({
      id: `mc-task-${sourceId}-${idx + 1}`,
      workspaceId,
      sourceId,
      title,
      owner,
      due: deadline.due,
      deadlineCertainty: deadline.certainty,
      taskConfidence,
      confidenceReason,
      priority,
      sourcePhrase: sentence,
      status: "pending",
      addedToCalendar: false,
      calendar: {
        startCol: deadline.startCol,
        endCol: deadline.endCol,
        keywords: title.slice(0, 20),
        exactTime: deadline.exactTime,
      },
      provenance: {
        sourceId,
        sourceTitle,
        sourceSender,
        sourceChannelLabel,
        sourcePhrase: sentence,
      },
    });

    if (extracted.length >= 6) break;
  }

  return extracted;
}

/**
 * Requirement #1: Reconciles newly extracted tasks on re-analysis against existing tasks
 * for the same source:
 * - Never overwrites accepted or user-edited tasks.
 * - Never silently recreates previously dismissed tasks.
 * - Avoids duplicate pending tasks.
 */
export function reconcileReanalyzedTasks(
  existingForSource: ManagedGhostTask[],
  newlyExtracted: ManagedGhostTask[]
): {
  reconciled: ManagedGhostTask[];
  addedCount: number;
  skippedCount: number;
} {
  // Always keep accepted, user-edited, and dismissed records intact
  const preserved = existingForSource.filter(
    (t) => t.status === "accepted" || t.status === "dismissed" || t.userEdited
  );

  // Also keep pending untouched tasks that still match or start fresh for unedited pending
  const existingKeys = new Set<string>();
  for (const t of preserved) {
    existingKeys.add(normalizeTaskKey(t.title));
    if (t.sourcePhrase) existingKeys.add(normalizeTaskKey(t.sourcePhrase));
  }

  const nextTasks: ManagedGhostTask[] = [...preserved];
  let addedCount = 0;
  let skippedCount = 0;

  for (const candidate of newlyExtracted) {
    const titleKey = normalizeTaskKey(candidate.title);
    const phraseKey = normalizeTaskKey(candidate.sourcePhrase);

    const matchesExisting =
      existingKeys.has(titleKey) ||
      (phraseKey && existingKeys.has(phraseKey)) ||
      preserved.some(
        (p) => tokenOverlapRatio(p.title, candidate.title) >= 0.72
      );

    if (matchesExisting) {
      skippedCount += 1;
      continue;
    }

    existingKeys.add(titleKey);
    if (phraseKey) existingKeys.add(phraseKey);
    nextTasks.push(candidate);
    addedCount += 1;
  }

  return { reconciled: nextTasks, addedCount, skippedCount };
}
