import type { PreviewGhostTask, PreviewThread } from "@/lib/sample-data";

export const MAX_CAPTURE_CHARS = 20_000;
export const MIN_CAPTURE_CHARS = 10;

export type TaskConfidence = "high" | "medium" | "needs_review";

export type GhostItemType = "task" | "follow_up" | "event" | "commitment";

export const ITEM_TYPE_META: Record<
  GhostItemType,
  { label: string; description: string }
> = {
  task: {
    label: "Task",
    description: "Concrete deliverable or action item.",
  },
  follow_up: {
    label: "Follow-up",
    description: "Check back or chase a pending response.",
  },
  event: {
    label: "Event",
    description: "Scheduled meeting, call, or review session.",
  },
  commitment: {
    label: "Commitment",
    description: "Promise or obligation without a concrete deliverable yet.",
  },
};

export type DeadlineCertainty =
  | "explicit_datetime"
  | "date_only"
  | "relative"
  | "event_based"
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
  relative: { label: "Relative deadline · confirm", needsConfirmation: true },
  event_based: { label: "Event-based deadline", needsConfirmation: true },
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
  itemType?: GhostItemType;
  title: string;
  originalTitle?: string;
  owner: string | null;
  due: string | null;
  rawDeadlineText?: string | null;
  normalizedDueIso?: string | null;
  deadlineCertainty: DeadlineCertainty;
  isConditional?: boolean;
  conditionTrigger?: string | null;
  taskConfidence: TaskConfidence;
  confidenceReason: string;
  confidenceBreakdown?: {
    action: "high" | "medium" | "low";
    owner: "high" | "medium" | "low";
    deadline: "high" | "medium" | "low";
  };
  evidenceVerified?: boolean;
  priority: "high" | "medium" | "low";
  sourcePhrase: string;
  originalSnippet?: string;
  status: GhostTaskStatus;
  acceptedTaskId?: string | null;
  dismissReason?: DismissReason;
  dismissedAt?: string;
  acceptedAt?: string;
  userEdited?: boolean;
  addedToCalendar?: boolean;
  taskOrigin?: "explicit" | "sop_inferred";
  triggeredByRuleId?: string | null;
  triggeredByRuleTitle?: string | null;
  triggeredByDocName?: string | null;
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

export type TaskRelation =
  | "exact_duplicate"
  | "semantic_duplicate"
  | "related"
  | "follow_up"
  | "distinct";

type ActionVerbClass =
  | "review"
  | "send"
  | "prepare"
  | "approve"
  | "schedule"
  | "follow_up"
  | "update"
  | "sign"
  | "pay"
  | "generic";

const ACTION_VERB_RULES: Array<[ActionVerbClass, RegExp]> = [
  ["follow_up", /\b(follow\s*up|check\s+back|circle\s+back|chase|nudge|remind|ping)\b/i],
  ["review", /\b(review|audit|inspect|proofread|verify|check|evaluate)\b/i],
  ["send", /\b(send|share|forward|email|deliver|ship|dispatch|submit)\b/i],
  ["prepare", /\b(prepare|draft|create|write|build|compile|export|assemble)\b/i],
  ["approve", /\b(approve|confirm|authorize|greenlight)\b/i],
  ["schedule", /\b(schedule|book|arrange|set\s+up|invite)\b/i],
  ["update", /\b(update|revise|edit|modify|fix|adjust|refactor)\b/i],
  ["sign", /\b(sign|execute|countersign)\b/i],
  ["pay", /\b(pay|invoice|bill|reimburse|wire)\b/i],
];

const STOP_WORDS = new Set([
  "the",
  "and",
  "for",
  "with",
  "from",
  "that",
  "this",
  "into",
  "over",
  "about",
  "please",
  "need",
  "should",
  "must",
  "will",
  "follow",
  "review",
  "send",
  "share",
  "prepare",
  "draft",
  "approve",
  "schedule",
  "update",
  "sign",
  "pay",
  "check",
  "verify",
]);

export function extractActionVerbClass(title: string): ActionVerbClass {
  const trimmed = title.trim();
  for (const [verbClass, pattern] of ACTION_VERB_RULES) {
    if (pattern.test(trimmed)) {
      return verbClass;
    }
  }
  return "generic";
}

function objectTokenOverlapRatio(a: string, b: string): number {
  const tokensA = new Set(
    normalizeTaskKey(a)
      .split(" ")
      .filter((t) => t.length > 2 && !STOP_WORDS.has(t))
  );
  const tokensB = new Set(
    normalizeTaskKey(b)
      .split(" ")
      .filter((t) => t.length > 2 && !STOP_WORDS.has(t))
  );
  if (tokensA.size === 0 || tokensB.size === 0) return 0;
  let shared = 0;
  for (const token of tokensA) {
    if (tokensB.has(token)) shared += 1;
  }
  return shared / Math.min(tokensA.size, tokensB.size);
}

function extractRecipientEntities(title: string): Set<string> {
  const entities = new Set<string>();
  // Match recipients/targets after prepositions: "to Alice", "with Finance", "for Sarah", "@bob"
  const prepRegex =
    /\b(?:to|with|for|from)\s+([a-z][a-z0-9_-]{1,24})\b/gi;
  const ignoreTargets = new Set([
    "the",
    "a",
    "an",
    "our",
    "my",
    "your",
    "their",
    "this",
    "that",
    "all",
    "be",
    "get",
    "review",
    "send",
    "share",
    "confirm",
    "finalize",
    "launch",
    "next",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
    "today",
    "tomorrow",
  ]);
  for (const match of title.matchAll(prepRegex)) {
    const token = match[1]?.toLowerCase();
    if (token && !ignoreTargets.has(token)) {
      entities.add(token);
    }
  }
  for (const match of title.matchAll(/@([a-z0-9_-]{2,24})/gi)) {
    const token = match[1]?.toLowerCase();
    if (token) entities.add(token);
  }
  return entities;
}

function hasDisjointRecipients(titleA: string, titleB: string): boolean {
  const recA = extractRecipientEntities(titleA);
  const recB = extractRecipientEntities(titleB);
  if (recA.size === 0 || recB.size === 0) return false;
  for (const r of recA) {
    if (recB.has(r)) return false;
  }
  return true;
}

/**
 * Classifies the relationship between a candidate Ghost Task and an existing task.
 * NEVER merges distinct deliverables (e.g. "Review Acme pricing doc" vs "Send Acme pricing doc"),
 * distinct recipients ("Send pricing doc to Alice" vs "Send pricing doc to Bob"),
 * or follow-up tasks simply because their titles share nouns.
 */
export function classifyTaskRelation(
  candidate: Pick<ManagedGhostTask, "title" | "itemType">,
  existing: Pick<ManagedGhostTask, "title" | "itemType">
): TaskRelation {
  const normA = normalizeTaskKey(candidate.title);
  const normB = normalizeTaskKey(existing.title);
  if (!normA || !normB) return "distinct";

  if (normA === normB) {
    return "exact_duplicate";
  }

  const verbA = extractActionVerbClass(candidate.title);
  const verbB = extractActionVerbClass(existing.title);
  const objOverlap = objectTokenOverlapRatio(candidate.title, existing.title);

  const isFollowUpA =
    candidate.itemType === "follow_up" || verbA === "follow_up";
  const isFollowUpB =
    existing.itemType === "follow_up" || verbB === "follow_up";

  if (isFollowUpA !== isFollowUpB && objOverlap >= 0.45) {
    return "follow_up";
  }

  // Distinct recipients/targets on the same deliverable => related, NEVER duplicate
  if (hasDisjointRecipients(candidate.title, existing.title) && objOverlap >= 0.45) {
    return "related";
  }

  // Different concrete action verb classes on the same object => distinct deliverables ("related")
  if (
    verbA !== "generic" &&
    verbB !== "generic" &&
    verbA !== verbB &&
    objOverlap >= 0.45
  ) {
    return "related";
  }

  // Same action verb class (or both generic) with high overlap => semantic duplicate
  if (
    (verbA === verbB || verbA === "generic" || verbB === "generic") &&
    (tokenOverlapRatio(normA, normB) >= 0.72 || objOverlap >= 0.8)
  ) {
    return "semantic_duplicate";
  }

  if (objOverlap >= 0.5) {
    return "related";
  }

  return "distinct";
}

/**
 * Checks whether a candidate Ghost Task is an exact or semantic duplicate of an already
 * accepted open task in the same workspace. Never flags distinct deliverables ("related")
 * or follow-up tasks as duplicates.
 */
export function findDuplicateTask(
  candidate: Pick<ManagedGhostTask, "id" | "title" | "itemType">,
  existingTasks: ManagedGhostTask[]
): ManagedGhostTask | null {
  const normCandidate = normalizeTaskKey(candidate.title);
  if (!normCandidate) return null;

  for (const task of existingTasks) {
    if (task.id === candidate.id) continue;
    if (task.status !== "accepted") continue;
    const relation = classifyTaskRelation(candidate, task);
    if (relation === "exact_duplicate" || relation === "semantic_duplicate") {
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
  rawDeadlineText: string | null;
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
      rawDeadlineText: explicitMatch[0],
      certainty: "explicit_datetime",
      startCol: col,
      endCol: col,
      exactTime: `${capitalize(dayRaw.slice(0, 3))} ${timeRaw}`,
    };
  }

  // Event-based deadlines (e.g. "before the board call", "after client signs", "prior to launch")
  const eventBasedMatch = sentence.match(
    /\b((?:before|after|prior\s+to|once|until)\s+(?:the\s+)?(?:board\s+call|client\s+(?:approves|signs|replies|responds)|launch|demo|meeting|kickoff|review|call|sync|release))\b/i
  );
  if (eventBasedMatch) {
    const phrase = eventBasedMatch[1];
    return {
      due: capitalize(phrase),
      rawDeadlineText: phrase,
      certainty: "event_based",
      startCol: 2,
      endCol: 4,
      exactTime: `${capitalize(phrase)} · Event-based`,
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
      rawDeadlineText: dayOnlyMatch[0],
      certainty: "date_only",
      startCol: Math.max(1, col - 1),
      endCol: col,
      exactTime: `${capitalize(dayRaw.slice(0, 3))} · Time unconfirmed`,
    };
  }

  // Relative deadlines ("tomorrow", "tomorrow afternoon", "in 2 days", "EOD", "end of day")
  const relativeMatch = sentence.match(
    /\b(tomorrow\s+(?:morning|afternoon|evening)|tomorrow|in\s+\d+\s+(?:hours?|days?|weeks?)|end\s+of\s+(?:day|week)|eod|eow)\b/i
  );
  if (relativeMatch) {
    const phrase = relativeMatch[1];
    return {
      due: capitalize(phrase),
      rawDeadlineText: phrase,
      certainty: "relative",
      startCol: 2,
      endCol: 3,
      exactTime: `${capitalize(phrase)} · Relative`,
    };
  }

  // Ambiguous deadlines ("next week", "this week", "soon", "ASAP")
  const ambiguousMatch = sentence.match(
    /\b(next\s+week|this\s+week|asap|soon)\b/i
  );
  if (ambiguousMatch) {
    const phrase = ambiguousMatch[1];
    return {
      due: capitalize(phrase),
      rawDeadlineText: phrase,
      certainty: "ambiguous",
      startCol: 2,
      endCol: 4,
      exactTime: `${capitalize(phrase)} · Needs confirmation`,
    };
  }

  return {
    due: null,
    rawDeadlineText: null,
    certainty: "none",
    startCol: 1,
    endCol: 2,
    exactTime: "No deadline stated",
  };
}

function classifyDeterministicItemType(sentence: string): GhostItemType {
  if (
    /\b(follow\s*up|check\s+back|circle\s+back|chase|nudge|remind|ping\s+again)\b/i.test(
      sentence
    )
  ) {
    return "follow_up";
  }
  if (
    /\b(schedule|book|set\s+up|arrange|join|attend|host)\b[^.!?]*\b(sync|call|meeting|demo|kickoff|standup|1:1|interview)\b/i.test(
      sentence
    )
  ) {
    return "event";
  }
  if (
    /\b(i'll|we'll|will\s+make\s+sure|promise|commit\s+to|plan\s+to)\b/i.test(
      sentence
    ) &&
    !/\b(send|share|export|deliver|submit|approve|review|draft)\b/i.test(
      sentence
    )
  ) {
    return "commitment";
  }
  return "task";
}

function extractConditionFromSentence(sentence: string): {
  isConditional: boolean;
  conditionTrigger: string | null;
} {
  const match = sentence.match(
    /\b((?:if|unless|in\s+case)\s+[^,;:.!?]{4,90})/i
  );
  if (!match) {
    return { isConditional: false, conditionTrigger: null };
  }
  return {
    isConditional: true,
    conditionTrigger: match[1].trim(),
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
    const itemType = classifyDeterministicItemType(sentence);
    const condition = extractConditionFromSentence(sentence);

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

    const taskConfidence: TaskConfidence =
      isTentative || condition.isConditional
        ? "needs_review"
        : isDirect
          ? "high"
          : "medium";

    const confidenceReason = condition.isConditional
      ? `Conditional action (${condition.conditionTrigger}); verify trigger before committing.`
      : taskConfidence === "high"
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
      itemType,
      title,
      originalTitle: title,
      owner,
      due: deadline.due,
      rawDeadlineText: deadline.rawDeadlineText,
      normalizedDueIso: null,
      deadlineCertainty: deadline.certainty,
      isConditional: condition.isConditional,
      conditionTrigger: condition.conditionTrigger,
      taskConfidence,
      confidenceReason,
      confidenceBreakdown: {
        action: isDirect ? "high" : isTentative ? "low" : "medium",
        owner: owner ? "high" : "low",
        deadline:
          deadline.certainty === "explicit_datetime"
            ? "high"
            : deadline.certainty === "none"
              ? "low"
              : "medium",
      },
      evidenceVerified: true,
      priority,
      sourcePhrase: sentence,
      originalSnippet: sentence,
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
 * Generates a stable fingerprint for candidate reconciliation across scans.
 */
export function buildCandidateFingerprint(
  candidate: Pick<ManagedGhostTask, "title" | "originalTitle" | "itemType">
): string {
  const baseTitle = candidate.originalTitle ?? candidate.title;
  const verb = extractActionVerbClass(baseTitle);
  const typePrefix = candidate.itemType ?? "task";
  return `${typePrefix}:${verb}:${normalizeTaskKey(baseTitle)}`;
}

function candidateMatchesExisting(
  candidate: ManagedGhostTask,
  existing: ManagedGhostTask
): boolean {
  const relCurrent = classifyTaskRelation(candidate, existing);
  if (
    relCurrent === "exact_duplicate" ||
    relCurrent === "semantic_duplicate"
  ) {
    return true;
  }

  if (existing.originalTitle && existing.originalTitle !== existing.title) {
    const relOriginal = classifyTaskRelation(candidate, {
      title: existing.originalTitle,
      itemType: existing.itemType,
    });
    if (
      relOriginal === "exact_duplicate" ||
      relOriginal === "semantic_duplicate"
    ) {
      return true;
    }
  }

  // Check snippet match ONLY when verbs/types/recipients aren't distinct deliverables
  if (relCurrent !== "related" && relCurrent !== "follow_up") {
    const candidateSnippetKey = normalizeTaskKey(
      candidate.originalSnippet ?? candidate.sourcePhrase
    );
    const existingSnippetKey = normalizeTaskKey(
      existing.originalSnippet ?? existing.sourcePhrase
    );
    if (
      candidateSnippetKey &&
      existingSnippetKey &&
      candidateSnippetKey === existingSnippetKey
    ) {
      return true;
    }
  }

  return false;
}

/**
 * Reconciles newly extracted tasks on re-analysis against existing tasks
 * for the same source:
 * - Never overwrites accepted, dismissed, or user-edited tasks.
 * - Preserves existing unedited pending candidates (keeping their DB UUID!) when they still match,
 *   preventing duplicate DB inserts on repeated scans.
 * - Never silently resurrects previously dismissed tasks.
 * - Matches against both current and original (pre-edit) title/snippet.
 * - Never merges distinct deliverables ("related") or "follow_up" items.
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
  const existingUneditedPending = existingForSource.filter(
    (t) => t.status === "pending" && !t.userEdited
  );

  const nextTasks: ManagedGhostTask[] = [...preserved];
  let addedCount = 0;
  let skippedCount = 0;

  for (const candidate of newlyExtracted) {
    if (nextTasks.some((existing) => candidateMatchesExisting(candidate, existing))) {
      skippedCount += 1;
      continue;
    }

    // Preserve existing pending DB candidate (and its UUID) if it still matches
    const matchedPending = existingUneditedPending.find((p) =>
      candidateMatchesExisting(candidate, p)
    );
    if (matchedPending) {
      nextTasks.push(matchedPending);
      skippedCount += 1;
      continue;
    }

    nextTasks.push({
      ...candidate,
      originalTitle: candidate.originalTitle ?? candidate.title,
      originalSnippet: candidate.originalSnippet ?? candidate.sourcePhrase,
    });
    addedCount += 1;
  }

  return { reconciled: nextTasks, addedCount, skippedCount };
}
