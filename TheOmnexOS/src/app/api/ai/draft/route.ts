import { streamText } from "ai";
import { NextResponse } from "next/server";
import { getGeminiModel } from "@/lib/ai/provider";
import { checkDistributedRateLimit } from "@/lib/ai/rate-limit";
import { draftRequestSchema } from "@/lib/ai/schemas";
import { isGeminiConfigured } from "@/lib/env";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const { user, supabase, configured } = await getAuthenticatedUser();

  if (configured && (!user || !supabase)) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  const rate = await checkDistributedRateLimit({
    supabase: configured ? supabase : null,
    userId: user?.id ?? null,
    bucket: "draft_reply",
    limit: 20,
    windowSeconds: 60,
  });
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many draft requests. Please wait a moment." },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSec) },
      }
    );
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
        .neq("source_type", "email")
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

  const toneGuidance =
    parsed.data.tone === "friendly"
      ? "Warm, approachable, and clear."
      : parsed.data.tone === "concise"
        ? "Ultra-concise, 2 to 3 short sentences, zero fluff."
        : "Professional, direct, and executive-ready.";

  const promptParts = [
    parsed.data.threadContext
      ? `ORIGINAL THREAD CONTEXT:\n${parsed.data.threadContext}`
      : null,
    parsed.data.commitments && parsed.data.commitments.length > 0
      ? `DETECTED COMMITMENTS TO PRESERVE:\n${parsed.data.commitments.map((c) => `- ${c}`).join("\n")}`
      : null,
    parsed.data.userEdits
      ? `USER'S CURRENT DRAFT / EDITS (preserve their intent and manual wording where possible):\n${parsed.data.userEdits}`
      : null,
    parsed.data.senderSignature
      ? `SENDER SIGN-OFF TEMPLATE (always end the reply using this exact sender sign-off):\n${parsed.data.senderSignature}`
      : null,
    `INSTRUCTION:\n${parsed.data.instruction || "Write a grounded reply."}`,
  ].filter(Boolean);

  const result = streamText({
    model: getGeminiModel(),
    system: [
      `You are the drafting assistant for TheOmnexOS, strictly scoped to workspace "${workspaceName}".`,
      `Workspace voice: ${toneOfVoice}. Requested tone: ${toneGuidance}`,
      "Preserve all facts from the original thread, detected commitments, Brain Vault references, and any manual edits the user already made. Never invent facts or claim an email has been sent.",
      `---\nWORKSPACE BRAIN VAULT:\n${knowledgeContext}\n---`,
    ].join("\n"),
    prompt: promptParts.join("\n\n"),
  });

  return result.toTextStreamResponse();
}
