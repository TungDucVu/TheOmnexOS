import { z } from "zod";

export const workspaceCreateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Workspace name is required")
    .max(80, "Max 80 characters"),
  toneOfVoice: z
    .string()
    .trim()
    .min(1, "Tone of voice is required")
    .max(240)
    .default("Direct, concise, solution-first"),
});

export const workspaceUpdateSchema = z.object({
  id: z.string().uuid("Invalid workspace ID"),
  name: z.string().trim().min(1).max(80).optional(),
  toneOfVoice: z.string().trim().min(1).max(240).optional(),
});

export const knowledgeCreateSchema = z.object({
  workspaceId: z.string().uuid("Invalid workspace ID"),
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(160),
  content: z
    .string()
    .trim()
    .min(1, "Content is required")
    .max(20000),
  sourceType: z.enum(["note", "file", "email"]).default("note"),
});

export const taskCreateSchema = z.object({
  workspaceId: z.string().uuid("Invalid workspace ID"),
  title: z.string().trim().min(1, "Task title is required").max(200),
  dueDate: z.string().trim().max(80).nullable().optional(),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
  sourceSnippet: z.string().trim().max(500).nullable().optional(),
  isAiSuggested: z.boolean().default(false),
});

export const taskUpdateSchema = z.object({
  id: z.string().uuid("Invalid task ID"),
  status: z.enum(["todo", "done"]).optional(),
  title: z.string().trim().min(1).max(200).optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
});

export const extractTasksRequestSchema = z.object({
  workspaceId: z.string().uuid("Invalid workspace ID"),
  rawText: z
    .string()
    .trim()
    .min(10, "Paste at least 10 characters")
    .max(20000, "Maximum 20,000 characters per capture"),
  contentType: z
    .enum(["email", "meeting_notes", "message", "other"])
    .optional(),
  sourceTitle: z.string().trim().max(160).optional(),
  referenceTimeIso: z.string().trim().max(40).optional(),
  timezone: z.string().trim().max(80).optional(),
});

export const ghostItemTypeSchema = z.enum([
  "task",
  "follow_up",
  "event",
  "commitment",
]);

export const deadlineCertaintySchema = z.enum([
  "explicit_datetime",
  "date_only",
  "relative",
  "event_based",
  "ambiguous",
  "none",
]);

export const confidenceLevelSchema = z.enum(["high", "medium", "low"]);

export const ghostTaskItemSchema = z.object({
  itemType: ghostItemTypeSchema
    .default("task")
    .describe(
      "Classify the item: 'task' for a concrete deliverable/action, 'follow_up' for checking back or chasing a response, 'event' for a scheduled meeting/call/demo, 'commitment' for an informal promise or obligation without a concrete deliverable yet."
    ),
  title: z.string().describe("Short, specific task starting with an action verb"),
  owner: z
    .string()
    .nullable()
    .describe(
      "Responsible person ONLY if explicitly identifiable in the text, otherwise null. Never invent an owner."
    ),
  dueDate: z
    .string()
    .nullable()
    .describe(
      "Human-readable deadline label (resolved if possible, or matching rawDeadlineText), or null if none. Never invent a deadline."
    ),
  rawDeadlineText: z
    .string()
    .nullable()
    .optional()
    .describe(
      "Exact verbatim deadline wording from the text (e.g. 'by Friday 3pm', 'before the board call', 'tomorrow afternoon'), or null if none."
    ),
  normalizedDueIso: z
    .string()
    .nullable()
    .optional()
    .describe(
      "ISO 8601 timestamp/date resolved against the provided referenceTimeIso and timezone when unambiguously resolvable; otherwise null."
    ),
  deadlineCertainty: deadlineCertaintySchema.describe(
    "explicit_datetime if exact date+clock time; date_only if calendar date without time; relative if relative to reference time (e.g. 'tomorrow', 'in 2 days', 'next Tuesday'); event_based if anchored to an event (e.g. 'before the board call', 'after client signs'); ambiguous if vague ('soon', 'ASAP', 'next week'); none if no deadline."
  ),
  isConditional: z
    .boolean()
    .default(false)
    .describe(
      "True if this action only applies under a condition (e.g. 'if they haven't replied', 'unless legal approves')."
    ),
  conditionTrigger: z
    .string()
    .nullable()
    .optional()
    .describe(
      "Exact condition clause from the text when isConditional is true (e.g. 'if client has not responded by Thursday noon'); otherwise null."
    ),
  confidence: z
    .enum(["high", "medium", "needs_review"])
    .describe(
      "high if explicit action and commitment; medium if action implied without clear owner/intent; needs_review if inferred or conditional/uncertain."
    ),
  confidenceReason: z
    .string()
    .describe("One short sentence explaining why Omnex detected this item."),
  confidenceBreakdown: z
    .object({
      action: confidenceLevelSchema,
      owner: confidenceLevelSchema,
      deadline: confidenceLevelSchema,
    })
    .optional()
    .describe(
      "Independent confidence levels for action clarity, owner attribution, and deadline specificity."
    ),
  priority: z.enum(["low", "medium", "high"]).describe("Priority based on urgency"),
  sourceSnippet: z
    .string()
    .describe("Exact verbatim quote from the text showing the commitment or request"),
});

export const extractTasksOutputSchema = z.object({
  summary: z.string().describe("One-sentence summary of the message"),
  tasks: z
    .array(ghostTaskItemSchema)
    .describe("List of actionable tasks or commitments that could slip"),
});

export const draftRequestSchema = z.object({
  workspaceId: z.string().uuid("Invalid workspace ID"),
  instruction: z
    .string()
    .trim()
    .max(4000)
    .default("Draft a clear, grounded reply."),
  tone: z.enum(["professional", "friendly", "concise"]).default("professional"),
  threadContext: z.string().trim().max(12000).optional(),
  userEdits: z.string().trim().max(8000).optional(),
  commitments: z.array(z.string().trim().max(240)).max(12).optional(),
  senderSignature: z.string().trim().max(400).optional(),
});

export const ghostCandidateInputSchema = z.object({
  sourceId: z.string().uuid("Invalid source ID").nullable().optional(),
  itemType: ghostItemTypeSchema.default("task"),
  title: z.string().trim().min(1).max(240),
  originalTitle: z.string().trim().min(1).max(240).optional(),
  owner: z.string().trim().max(120).nullable().optional(),
  dueDate: z.string().trim().max(120).nullable().optional(),
  rawDeadlineText: z.string().trim().max(160).nullable().optional(),
  normalizedDueIso: z.string().trim().max(60).nullable().optional(),
  deadlineCertainty: deadlineCertaintySchema.default("none"),
  isConditional: z.boolean().default(false),
  conditionTrigger: z.string().trim().max(240).nullable().optional(),
  confidence: z.enum(["high", "medium", "needs_review"]).default("medium"),
  confidenceReason: z.string().trim().max(400).nullable().optional(),
  evidenceVerified: z.boolean().default(true),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
  sourceSnippet: z.string().trim().min(1).max(1000),
  originalSnippet: z.string().trim().min(1).max(1000).optional(),
  fingerprint: z.string().trim().min(1).max(240),
});

export const ghostCandidateBatchCreateSchema = z.object({
  workspaceId: z.string().uuid("Invalid workspace ID"),
  candidates: z.array(ghostCandidateInputSchema).min(1).max(50),
});

export const ghostCandidateUpdateSchema = z.object({
  id: z.string().uuid("Invalid candidate ID"),
  reviewStatus: z.enum(["pending", "accepted", "dismissed"]).optional(),
  acceptedTaskId: z.string().uuid().nullable().optional(),
  dismissReason: z
    .enum(["not_a_task", "already_done", "duplicate", "not_mine"])
    .nullable()
    .optional(),
  title: z.string().trim().min(1).max(240).optional(),
  dueDate: z.string().trim().max(120).nullable().optional(),
  deadlineCertainty: deadlineCertaintySchema.optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  userEdited: z.boolean().optional(),
});

export type GhostTaskItem = z.infer<typeof ghostTaskItemSchema>;
export type ExtractTasksOutput = z.infer<typeof extractTasksOutputSchema>;
