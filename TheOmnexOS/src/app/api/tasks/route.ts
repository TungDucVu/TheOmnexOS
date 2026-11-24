import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { taskCreateSchema, taskUpdateSchema } from "@/lib/ai/schemas";

const uuidSchema = z.string().uuid();

export async function GET(request: Request) {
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

  const { searchParams } = new URL(request.url);
  const workspaceId = searchParams.get("workspaceId") ?? "";
  if (!uuidSchema.safeParse(workspaceId).success) {
    return NextResponse.json(
      { error: "Thiếu hoặc sai định dạng workspaceId." },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("tasks")
    .select(
      "id, workspace_id, title, due_date, priority, status, source_snippet, is_ai_suggested, created_at"
    )
    .eq("workspace_id", workspaceId)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ tasks: data ?? [] });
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
  const parsed = taskCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ." },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("tasks")
    .insert({
      workspace_id: parsed.data.workspaceId,
      title: parsed.data.title,
      due_date: parsed.data.dueDate ?? null,
      priority: parsed.data.priority,
      source_snippet: parsed.data.sourceSnippet ?? null,
      is_ai_suggested: parsed.data.isAiSuggested,
    })
    .select(
      "id, workspace_id, title, due_date, priority, status, source_snippet, is_ai_suggested, created_at"
    )
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 403 });
  }

  return NextResponse.json({ task: data }, { status: 201 });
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
  const parsed = taskUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ." },
      { status: 400 }
    );
  }

  const updates: Record<string, string> = {};
  if (parsed.data.status) updates.status = parsed.data.status;
  if (parsed.data.title) updates.title = parsed.data.title;
  if (parsed.data.priority) updates.priority = parsed.data.priority;

  const { data, error } = await supabase
    .from("tasks")
    .update(updates)
    .eq("id", parsed.data.id)
    .select(
      "id, workspace_id, title, due_date, priority, status, source_snippet, is_ai_suggested, created_at"
    )
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ task: data });
}

export async function DELETE(request: Request) {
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

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id") ?? "";
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "ID công việc không hợp lệ." }, { status: 400 });
  }

  const { error } = await supabase.from("tasks").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
