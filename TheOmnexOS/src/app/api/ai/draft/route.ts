import { streamText } from "ai";
import { NextResponse } from "next/server";
import { getGeminiModel } from "@/lib/ai/provider";
import { draftRequestSchema } from "@/lib/ai/schemas";
import { isGeminiConfigured } from "@/lib/env";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const { user, supabase, configured } = await getAuthenticatedUser();

  if (configured && (!user || !supabase)) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = draftRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request" },
      { status: 400 }
    );
  }

  if (!isGeminiConfigured()) {
    return NextResponse.json(
      {
        error:
          "GOOGLE_GENERATIVE_AI_API_KEY is missing in .env.local.",
      },
      { status: 503 }
    );
  }

  let workspaceName = "Default Workspace";
  let toneOfVoice = "Direct, concise, solution-first";
  let knowledgeContext = "No documents in Brain Vault yet.";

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
        { error: "Workspace not found or access denied" },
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
      `You are the drafting assistant for TheOmnexOS, strictly scoped to workspace "${workspaceName}".`,
      `Required tone of voice: ${toneOfVoice}.`,
      "Use only the Brain Vault context below to write a clear, concise English response with no filler.",
      `---\nWORKSPACE BRAIN VAULT:\n${knowledgeContext}\n---`,
    ].join("\n"),
    prompt: parsed.data.instruction,
  });

  return result.toTextStreamResponse();
}
