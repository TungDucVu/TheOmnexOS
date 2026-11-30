import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import {
  workspaceCreateSchema,
  workspaceUpdateSchema,
} from "@/lib/ai/schemas";

const uuidSchema = z.string().uuid();

export async function GET() {
  const { user, supabase, configured } = await getAuthenticatedUser();
  if (!configured) {
    return NextResponse.json(
      { error: "Supabase not configured" },
      { status: 503 }
    );
  }
  if (!user || !supabase) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  // RLS on public.workspaces restricts rows to (select auth.uid()) = user_id
  const { data, error } = await supabase
    .from("workspaces")
    .select("id, user_id, name, tone_of_voice, created_at, updated_at")
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ workspaces: data ?? [] });
}

export async function POST(request: Request) {
  const { user, supabase, configured } = await getAuthenticatedUser();
  if (!configured) {
    return NextResponse.json(
      { error: "Supabase not configured" },
      { status: 503 }
    );
  }
  if (!user || !supabase) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = workspaceCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request" },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("workspaces")
    .insert({
      user_id: user.id,
      name: parsed.data.name,
      tone_of_voice: parsed.data.toneOfVoice,
    })
    .select("id, user_id, name, tone_of_voice, created_at, updated_at")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const response = NextResponse.json({ workspace: data }, { status: 201 });
  response.cookies.delete("omnex_new_signup");
  return response;
}

export async function PATCH(request: Request) {
  const { user, supabase, configured } = await getAuthenticatedUser();
  if (!configured) {
    return NextResponse.json(
      { error: "Supabase not configured" },
      { status: 503 }
    );
  }
  if (!user || !supabase) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = workspaceUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request" },
      { status: 400 }
    );
  }

  const updates: Record<string, string> = {
    updated_at: new Date().toISOString(),
  };
  if (parsed.data.name) updates.name = parsed.data.name;
  if (parsed.data.toneOfVoice) updates.tone_of_voice = parsed.data.toneOfVoice;

  const { data, error } = await supabase
    .from("workspaces")
    .update(updates)
    .eq("id", parsed.data.id)
    .eq("user_id", user.id)
    .select("id, user_id, name, tone_of_voice, created_at, updated_at")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ workspace: data });
}

export async function DELETE(request: Request) {
  const { user, supabase, configured } = await getAuthenticatedUser();
  if (!configured) {
    return NextResponse.json(
      { error: "Supabase not configured" },
      { status: 503 }
    );
  }
  if (!user || !supabase) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id") ?? "";
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json(
      { error: "Invalid workspace ID" },
      { status: 400 }
    );
  }

  // RLS + explicit user_id check; cascades knowledge_items, tasks, and ghost_task_candidates
  const { error } = await supabase
    .from("workspaces")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
