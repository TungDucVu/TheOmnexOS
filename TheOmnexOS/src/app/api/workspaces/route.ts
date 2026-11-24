import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import {
  workspaceCreateSchema,
  workspaceUpdateSchema,
} from "@/lib/ai/schemas";

export async function GET() {
  const { user, supabase, configured } = await getAuthenticatedUser();
  if (!configured) {
    return NextResponse.json(
      { error: "Supabase chưa được cấu hình trong .env.local." },
      { status: 503 }
    );
  }
  if (!user || !supabase) {
    return NextResponse.json({ error: "Vui lòng đăng nhập." }, { status: 401 });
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
      { error: "Supabase chưa được cấu hình trong .env.local." },
      { status: 503 }
    );
  }
  if (!user || !supabase) {
    return NextResponse.json({ error: "Vui lòng đăng nhập." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = workspaceCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ." },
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

  return NextResponse.json({ workspace: data }, { status: 201 });
}

export async function PATCH(request: Request) {
  const { user, supabase, configured } = await getAuthenticatedUser();
  if (!configured) {
    return NextResponse.json(
      { error: "Supabase chưa được cấu hình trong .env.local." },
      { status: 503 }
    );
  }
  if (!user || !supabase) {
    return NextResponse.json({ error: "Vui lòng đăng nhập." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = workspaceUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ." },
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
