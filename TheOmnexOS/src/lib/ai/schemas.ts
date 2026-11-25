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
    .max(15000),
});

export const ghostTaskItemSchema = z.object({
  title: z.string().describe("Short, specific task starting with an action verb"),
  dueDate: z
    .string()
    .nullable()
    .describe("Extracted deadline from the text, or null if none"),
  priority: z.enum(["low", "medium", "high"]).describe("Priority based on urgency"),
  sourceSnippet: z
    .string()
    .describe("Exact quote from the text showing the commitment or request"),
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
    .min(5, "Enter at least 5 characters")
    .max(4000),
});

export type GhostTaskItem = z.infer<typeof ghostTaskItemSchema>;
export type ExtractTasksOutput = z.infer<typeof extractTasksOutputSchema>;
