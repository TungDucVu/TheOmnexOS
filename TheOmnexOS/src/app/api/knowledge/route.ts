import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { knowledgeCreateSchema } from "@/lib/ai/schemas";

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
    .from("knowledge_items")
    .select("id, workspace_id, title, content, source_type, created_at")
    .eq("workspace_id", workspaceId)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ items: data ?? [] });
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
  const parsed = knowledgeCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ." },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("knowledge_items")
    .insert({
      workspace_id: parsed.data.workspaceId,
      title: parsed.data.title,
      content: parsed.data.content,
      source_type: parsed.data.sourceType,
    })
    .select("id, workspace_id, title, content, source_type, created_at")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 403 });
  }

  return NextResponse.json({ item: data }, { status: 201 });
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
    return NextResponse.json({ error: "ID tài liệu không hợp lệ." }, { status: 400 });
  }

  const { error } = await supabase.from("knowledge_items").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
