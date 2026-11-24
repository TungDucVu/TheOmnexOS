import { generateText, Output } from "ai";
import { NextResponse } from "next/server";
import { getGeminiModel } from "@/lib/ai/provider";
import {
  extractTasksOutputSchema,
  extractTasksRequestSchema,
} from "@/lib/ai/schemas";
import { isGeminiConfigured } from "@/lib/env";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const { user, supabase, configured } = await getAuthenticatedUser();

  if (configured && (!user || !supabase)) {
    return NextResponse.json({ error: "Vui lòng đăng nhập." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = extractTasksRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ." },
      { status: 400 }
    );
  }

  // Verify the caller owns this workspace via RLS before calling the LLM
  if (configured && supabase) {
    const { data: workspace, error: wsError } = await supabase
      .from("workspaces")
      .select("id")
      .eq("id", parsed.data.workspaceId)
      .single();

    if (wsError || !workspace) {
      return NextResponse.json(
        { error: "Không tìm thấy không gian làm việc hoặc bạn không có quyền truy cập." },
        { status: 403 }
      );
    }
  }

  if (!isGeminiConfigured()) {
    return NextResponse.json(
      {
        error:
          "GOOGLE_GENERATIVE_AI_API_KEY chưa được điền trong .env.local. Lấy key miễn phí tại https://aistudio.google.com/apikey để chạy Ghost Task Detector bằng Gemini.",
      },
      { status: 503 }
    );
  }

  try {
    const { output } = await generateText({
      model: getGeminiModel(),
      output: Output.object({
        schema: extractTasksOutputSchema,
      }),
      system:
        "Bạn là Ghost Task Detector của TheOmnexOS. Nhiệm vụ của bạn là đọc email, tin nhắn hoặc ghi chú cuộc họp tiếng Việt/Anh và trích xuất chính xác mọi lời hứa, hành động cần làm hoặc đầu việc có nguy cơ bị bỏ quên. Trả lời bằng tiếng Việt súc tích, rõ ràng.",
      prompt: `Hãy phân tích nội dung sau và trích xuất tóm tắt kèm danh sách các việc cần làm:\n\n${parsed.data.rawText}`,
    });

    return NextResponse.json(output);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Không thể phân tích nội dung bằng Gemini.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
