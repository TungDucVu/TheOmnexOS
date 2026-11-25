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
        "You are Ghost Task Detector for TheOmnexOS. Read the email, chat, or meeting notes and extract every commitment, follow-up, or deadline that could slip. Respond in concise, plain English.",
      prompt: `Extract a brief summary and actionable tasks from this text:\n\n${parsed.data.rawText}`,
    });

    return NextResponse.json(output);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to analyze text";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
