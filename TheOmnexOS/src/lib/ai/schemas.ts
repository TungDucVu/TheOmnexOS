import { z } from "zod";

export const workspaceCreateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Tên không gian không được để trống.")
    .max(80, "Tên không gian tối đa 80 ký tự."),
  toneOfVoice: z
    .string()
    .trim()
    .min(1, "Vui lòng chọn hoặc nhập giọng văn.")
    .max(240)
    .default("Chuyên nghiệp, súc tích và đi thẳng vào giải pháp"),
});

export const workspaceUpdateSchema = z.object({
  id: z.string().uuid("ID không gian không hợp lệ."),
  name: z.string().trim().min(1).max(80).optional(),
  toneOfVoice: z.string().trim().min(1).max(240).optional(),
});

export const knowledgeCreateSchema = z.object({
  workspaceId: z.string().uuid("ID không gian không hợp lệ."),
  title: z
    .string()
    .trim()
    .min(1, "Tiêu đề tài liệu không được để trống.")
    .max(160),
  content: z
    .string()
    .trim()
    .min(1, "Nội dung tài liệu không được để trống.")
    .max(20000),
  sourceType: z.enum(["note", "file", "email"]).default("note"),
});

export const taskCreateSchema = z.object({
  workspaceId: z.string().uuid("ID không gian không hợp lệ."),
  title: z.string().trim().min(1, "Tên công việc không được để trống.").max(200),
  dueDate: z.string().trim().max(80).nullable().optional(),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
  sourceSnippet: z.string().trim().max(500).nullable().optional(),
  isAiSuggested: z.boolean().default(false),
});

export const taskUpdateSchema = z.object({
  id: z.string().uuid("ID công việc không hợp lệ."),
  status: z.enum(["todo", "done"]).optional(),
  title: z.string().trim().min(1).max(200).optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
});

export const extractTasksRequestSchema = z.object({
  workspaceId: z.string().uuid("ID không gian không hợp lệ."),
  rawText: z
    .string()
    .trim()
    .min(10, "Vui lòng dán nội dung tối thiểu 10 ký tự để AI phân tích.")
    .max(15000),
});

export const ghostTaskItemSchema = z.object({
  title: z.string().describe("Tiêu đề công việc cụ thể, ngắn gọn, bắt đầu bằng động từ"),
  dueDate: z
    .string()
    .nullable()
    .describe("Hạn chót dự kiến rút ra từ văn bản (hoặc null nếu không đề cập)"),
  priority: z.enum(["low", "medium", "high"]).describe("Mức độ ưu tiên dựa trên ngữ cảnh"),
  sourceSnippet: z
    .string()
    .describe("Câu trích dẫn gốc chứa lời hứa hoặc yêu cầu trong văn bản"),
});

export const extractTasksOutputSchema = z.object({
  summary: z.string().describe("Tóm tắt ngắn gọn 1-2 câu về bối cảnh chính"),
  tasks: z
    .array(ghostTaskItemSchema)
    .describe("Danh sách các việc cần làm hoặc lời hứa có nguy cơ bị bỏ quên"),
});

export const draftRequestSchema = z.object({
  workspaceId: z.string().uuid("ID không gian không hợp lệ."),
  instruction: z
    .string()
    .trim()
    .min(5, "Vui lòng nhập yêu cầu soạn thảo.")
    .max(4000),
});

export type GhostTaskItem = z.infer<typeof ghostTaskItemSchema>;
export type ExtractTasksOutput = z.infer<typeof extractTasksOutputSchema>;
