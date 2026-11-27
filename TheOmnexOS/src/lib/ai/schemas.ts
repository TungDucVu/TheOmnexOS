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
});

export const ghostTaskItemSchema = z.object({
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
      "Extracted deadline exactly as stated in the text, or null if none. Never invent a deadline."
    ),
  deadlineCertainty: z
    .enum(["explicit_datetime", "date_only", "ambiguous", "none"])
    .describe(
      "explicit_datetime if both day and exact clock time are stated; date_only if only a day/date is stated; ambiguous if relative/vague like tomorrow afternoon or next week; none if no deadline."
    ),
  confidence: z
    .enum(["high", "medium", "needs_review"])
    .describe(
      "high if explicit action and commitment; medium if action implied without clear owner/intent; needs_review if inferred from context."
    ),
  confidenceReason: z
    .string()
    .describe("One short sentence explaining why Omnex detected this task."),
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
});

export type GhostTaskItem = z.infer<typeof ghostTaskItemSchema>;
export type ExtractTasksOutput = z.infer<typeof extractTasksOutputSchema>;
