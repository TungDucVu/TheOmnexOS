import { streamText } from "ai";
import { NextResponse } from "next/server";
import { getGeminiModel } from "@/lib/ai/provider";
import { draftRequestSchema } from "@/lib/ai/schemas";
import { isGeminiConfigured } from "@/lib/env";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const { user, supabase, configured } = await getAuthenticatedUser();

  if (configured && (!user || !supabase)) {
    return NextResponse.json({ error: "Vui lòng đăng nhập." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = draftRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ." },
      { status: 400 }
    );
  }

  if (!isGeminiConfigured()) {
    return NextResponse.json(
      {
        error:
          "GOOGLE_GENERATIVE_AI_API_KEY chưa được điền trong .env.local. Lấy key miễn phí tại https://aistudio.google.com/apikey để kích hoạt AI Draft.",
      },
      { status: 503 }
    );
  }

  let workspaceName = "Workspace mặc định";
  let toneOfVoice = "Chuyên nghiệp, súc tích và đi thẳng vào giải pháp";
  let knowledgeContext = "Chưa có tài liệu nào trong Brain Vault.";

  // Enforce tenant isolation strictly via RLS-scoped Supabase queries (never trust client context)
  if (configured && supabase) {
    const [wsResult, knowledgeResult] = await Promise.all([
      supabase
        .from("workspaces")
        .select("id, name, tone_of_voice")
        .eq("id", parsed.data.workspaceId)
        .single(),
      supabase
        .from("knowledge_items")
        .select("title, content")
        .eq("workspace_id", parsed.data.workspaceId)
        .order("created_at", { ascending: false })
        .limit(8),
    ]);

    if (wsResult.error || !wsResult.data) {
      return NextResponse.json(
        { error: "Không tìm thấy không gian làm việc hoặc bạn không có quyền truy cập." },
        { status: 403 }
      );
    }

    workspaceName = wsResult.data.name;
    toneOfVoice = wsResult.data.tone_of_voice;

    if (knowledgeResult.data && knowledgeResult.data.length > 0) {
      knowledgeContext = knowledgeResult.data
        .map((item) => `### ${item.title}\n${item.content.slice(0, 1500)}`)
        .join("\n\n");
    }
  }

  const result = streamText({
    model: getGeminiModel(),
    system: [
      `Bạn là trợ lý soạn thảo của TheOmnexOS đang làm việc độc lập trong không gian "${workspaceName}".`,
      `Giọng văn bắt buộc: ${toneOfVoice}.`,
      "Chỉ sử dụng tri thức được cung cấp dưới đây để soạn phản hồi/báo cáo bằng tiếng Việt rõ ràng, tự nhiên, không sáo rỗng.",
      `---\nBRAIN VAULT CỦA KHÔNG GIAN NÀY:\n${knowledgeContext}\n---`,
    ].join("\n"),
    prompt: parsed.data.instruction,
  });

  return result.toTextStreamResponse();
}
