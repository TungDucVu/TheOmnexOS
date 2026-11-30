import { streamText } from "ai";
import { NextResponse } from "next/server";
import { getGeminiModel } from "@/lib/ai/provider";
import { checkDistributedRateLimit } from "@/lib/ai/rate-limit";
import { draftRequestSchema } from "@/lib/ai/schemas";
import { isGeminiConfigured } from "@/lib/env";
import type { VaultRuleRecord } from "@/lib/sample-data";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import {
  formatApprovedVaultRulesBlock,
  mapVaultRuleRecord,
  rankRelevantVaultRules,
  type ManagedVaultRule,
} from "@/lib/vault-rules";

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
  let injectedRules: ManagedVaultRule[] = [];

  // Enforce tenant isolation strictly via RLS-scoped Supabase queries (never trust client context)
  if (configured && supabase) {
    const [wsResult, knowledgeResult, rulesResult] = await Promise.all([
      supabase
        .from("workspaces")
        .select("id, name, tone_of_voice")
        .eq("id", parsed.data.workspaceId)
        .single(),
      supabase
        .from("knowledge_items")
        .select("id, title, content")
        .eq("workspace_id", parsed.data.workspaceId)
        .neq("source_type", "email")
        .order("created_at", { ascending: false })
        .limit(8),
      supabase
        .from("vault_rules")
        .select("*")
        .eq("workspace_id", parsed.data.workspaceId)
        .eq("is_active", true)
        .eq("review_status", "approved")
        .order("created_at", { ascending: false })
        .limit(50),
    ]);

    if (wsResult.error || !wsResult.data) {
      return NextResponse.json(
        { error: "Workspace not found or access denied" },
        { status: 403 }
      );
    }

    workspaceName = wsResult.data.name;
    toneOfVoice = wsResult.data.tone_of_voice;

    const docNameById = new Map<string, string>();
    if (knowledgeResult.data && knowledgeResult.data.length > 0) {
      for (const item of knowledgeResult.data as Array<{
        id?: string;
        title: string;
        content: string;
      }>) {
        if (item.id) docNameById.set(item.id, item.title);
      }
      knowledgeContext = knowledgeResult.data
        .map((item) => `### ${item.title}\n${item.content.slice(0, 1500)}`)
        .join("\n\n");
    }

    if (
      !rulesResult.error &&
      Array.isArray(rulesResult.data) &&
      rulesResult.data.length > 0
    ) {
      const mapped = (rulesResult.data as VaultRuleRecord[]).map((r) =>
        mapVaultRuleRecord(r, docNameById.get(r.source_doc_id))
      );
      const rankingText = [
        parsed.data.threadContext ?? "",
        parsed.data.instruction ?? "",
        (parsed.data.commitments ?? []).join(" "),
      ].join(" ");
      injectedRules = rankRelevantVaultRules(
        mapped,
        rankingText,
        "email_drafts",
        12
      );
    }
  }

  const rulesPromptBlock = formatApprovedVaultRulesBlock(injectedRules);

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

  const systemLines = [
    `You are the drafting assistant for TheOmnexOS, strictly scoped to workspace "${workspaceName}".`,
    `Workspace voice: ${toneOfVoice}. Requested tone: ${toneGuidance}`,
    "Preserve all facts from the original thread, detected commitments, Brain Vault references, and any manual edits the user already made. Never invent facts, never claim an email has been sent, and NEVER promise or approve unconfirmed actions (e.g., refunds, discounts, exceptions) without explicit approval.",
    `---\nWORKSPACE BRAIN VAULT:\n${knowledgeContext}\n---`,
  ];

  if (rulesPromptBlock) {
    systemLines.push(
      "",
      "APPROVED WORKSPACE POLICIES, STYLE & GUARDRAILS (MUST OBEY):",
      rulesPromptBlock,
      "Policy enforcement:",
      "- Strictly obey every communication_guardrail (never promise unapproved actions or violate prohibitions).",
      "- Apply matching response_policy and escalation_rule requirements (e.g., request missing verification details such as transaction IDs when policy requires verification).",
      "- Follow response_style rules while honoring the user's requested tone."
    );
  }

  const result = streamText({
    model: getGeminiModel(),
    system: systemLines.join("\n"),
    prompt: promptParts.join("\n\n"),
  });

  const appliedRulesHeader = encodeURIComponent(
    JSON.stringify(
      injectedRules.map((r) => ({
        id: r.id,
        title: r.title,
        ruleType: r.ruleType,
        sourceDocId: r.sourceDocId,
        sourceDocName: r.sourceDocName ?? null,
      }))
    )
  );

  return result.toTextStreamResponse({
    headers: {
      "X-Omnex-Applied-Rules": appliedRulesHeader,
    },
  });
}
