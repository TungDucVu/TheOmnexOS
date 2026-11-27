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
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = extractTasksRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request" },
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
        { error: "Workspace not found or access denied" },
        { status: 403 }
      );
    }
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

  try {
    const { output } = await generateText({
      model: getGeminiModel(),
      output: Output.object({
        schema: extractTasksOutputSchema,
      }),
      system:
        "You are Ghost Task Detector for TheOmnexOS. Read the email, chat, or meeting notes and extract every genuine commitment, follow-up, or deadline that could slip. Rules: (1) Never invent owners or deadlines that are not in the text; return null if absent. (2) Distinguish explicit_datetime (day + exact time) from date_only (day without time) and ambiguous (relative/vague like 'tomorrow afternoon' or 'next week'). (3) Always quote the exact verbatim sourceSnippet from the input. (4) Return an empty tasks array if there are no genuine action items. Respond in concise, plain English.",
      prompt: `Content type: ${parsed.data.contentType ?? "unspecified"}\nSource title: ${parsed.data.sourceTitle ?? "unspecified"}\n\nExtract a brief summary and actionable tasks from this text:\n\n${parsed.data.rawText}`,
    });

    const outcome =
      output.tasks.length > 0 ? "completed_with_tasks" : "completed_no_tasks";

    return NextResponse.json({ ...output, outcome });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to analyze text";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
