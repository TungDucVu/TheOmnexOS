import { NextResponse } from "next/server";
import { z } from "zod";
import {
  ghostCandidateBatchCreateSchema,
  ghostCandidateUpdateSchema,
} from "@/lib/ai/schemas";
import { getAuthenticatedUser } from "@/lib/supabase/server";

const uuidSchema = z.string().uuid();

const CANDIDATE_SELECT = [
  "id",
  "workspace_id",
  "source_id",
  "accepted_task_id",
  "item_type",
  "title",
  "original_title",
  "owner",
  "due_date",
  "raw_deadline_text",
  "normalized_due_iso",
  "deadline_certainty",
  "is_conditional",
  "condition_trigger",
  "confidence",
  "confidence_reason",
  "evidence_verified",
  "priority",
  "source_snippet",
  "original_snippet",
  "review_status",
  "dismiss_reason",
  "user_edited",
  "fingerprint",
  "created_at",
  "updated_at",
].join(", ");

export async function GET(request: Request) {
  const { user, supabase, configured } = await getAuthenticatedUser();
  if (!configured) {
    return NextResponse.json({ candidates: [] });
  }
  if (!user || !supabase) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const workspaceId = searchParams.get("workspaceId");

  if (workspaceId && !uuidSchema.safeParse(workspaceId).success) {
    return NextResponse.json(
      { error: "Invalid workspaceId" },
      { status: 400 }
    );
  }

  let query = supabase
    .from("ghost_task_candidates")
    .select(CANDIDATE_SELECT)
    .order("created_at", { ascending: false });

  if (workspaceId) {
    query = query.eq("workspace_id", workspaceId);
  }

  const { data, error } = await query;
  if (error) {
    // Gracefully return empty if migration 0001 has not been applied yet
    if (error.code === "42P01" || error.message.includes("ghost_task_candidates")) {
      return NextResponse.json({ candidates: [], migrationPending: true });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ candidates: data ?? [] });
}

export async function POST(request: Request) {
  const { user, supabase, configured } = await getAuthenticatedUser();
  if (!configured) {
    return NextResponse.json(
      { error: "Supabase is not configured" },
      { status: 503 }
    );
  }
  if (!user || !supabase) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = ghostCandidateBatchCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid payload" },
      { status: 400 }
    );
  }

  const rows = parsed.data.candidates.map((c) => ({
    workspace_id: parsed.data.workspaceId,
    source_id: c.sourceId ?? null,
    item_type: c.itemType,
    title: c.title,
    original_title: c.originalTitle ?? c.title,
    owner: c.owner ?? null,
    due_date: c.dueDate ?? null,
    raw_deadline_text: c.rawDeadlineText ?? c.dueDate ?? null,
    normalized_due_iso: c.normalizedDueIso ?? null,
    deadline_certainty: c.deadlineCertainty,
    is_conditional: c.isConditional,
    condition_trigger: c.isConditional ? (c.conditionTrigger ?? null) : null,
    confidence: c.confidence,
    confidence_reason: c.confidenceReason ?? null,
    evidence_verified: c.evidenceVerified,
    priority: c.priority,
    source_snippet: c.sourceSnippet,
    original_snippet: c.originalSnippet ?? c.sourceSnippet,
    review_status: "pending",
    user_edited: false,
    fingerprint: c.fingerprint,
  }));

  const { data, error } = await supabase
    .from("ghost_task_candidates")
    .insert(rows)
    .select(CANDIDATE_SELECT);

  if (error) {
    if (error.code === "42P01" || error.message.includes("ghost_task_candidates")) {
      return NextResponse.json(
        { candidates: [], migrationPending: true },
        { status: 200 }
      );
    }
    // Idempotent retry handling when unique (workspace_id, source_id, fingerprint) already exists
    if (error.code === "23505") {
      const fingerprints = rows.map((r) => r.fingerprint);
      const { data: existing } = await supabase
        .from("ghost_task_candidates")
        .select(CANDIDATE_SELECT)
        .eq("workspace_id", parsed.data.workspaceId)
        .in("fingerprint", fingerprints);
      return NextResponse.json(
        { candidates: existing ?? [], deduplicated: true },
        { status: 200 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ candidates: data ?? [] }, { status: 201 });
}

export async function PATCH(request: Request) {
  const { user, supabase, configured } = await getAuthenticatedUser();
  if (!configured) {
    return NextResponse.json(
      { error: "Supabase is not configured" },
      { status: 503 }
    );
  }
  if (!user || !supabase) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = ghostCandidateUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid payload" },
      { status: 400 }
    );
  }

  // Note: original_title and original_snippet are intentionally immutable and never patched.
  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (parsed.data.reviewStatus !== undefined) {
    updates.review_status = parsed.data.reviewStatus;
  }
  if (parsed.data.acceptedTaskId !== undefined) {
    updates.accepted_task_id = parsed.data.acceptedTaskId;
  }
  if (parsed.data.dismissReason !== undefined) {
    updates.dismiss_reason = parsed.data.dismissReason;
  }
  if (parsed.data.title !== undefined) {
    updates.title = parsed.data.title;
  }
  if (parsed.data.dueDate !== undefined) {
    updates.due_date = parsed.data.dueDate;
  }
  if (parsed.data.deadlineCertainty !== undefined) {
    updates.deadline_certainty = parsed.data.deadlineCertainty;
  }
  if (parsed.data.priority !== undefined) {
    updates.priority = parsed.data.priority;
  }
  if (parsed.data.userEdited !== undefined) {
    updates.user_edited = parsed.data.userEdited;
  }

  const { data, error } = await supabase
    .from("ghost_task_candidates")
    .update(updates)
    .eq("id", parsed.data.id)
    .select(CANDIDATE_SELECT)
    .single();

  if (error) {
    if (error.code === "42P01" || error.message.includes("ghost_task_candidates")) {
      return NextResponse.json({ candidate: null, migrationPending: true });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ candidate: data });
}

export async function DELETE(request: Request) {
  const { user, supabase, configured } = await getAuthenticatedUser();
  if (!configured) {
    return NextResponse.json(
      { error: "Supabase is not configured" },
      { status: 503 }
    );
  }
  if (!user || !supabase) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id") ?? "";
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json(
      { error: "Invalid candidate ID" },
      { status: 400 }
    );
  }

  const { error } = await supabase
    .from("ghost_task_candidates")
    .delete()
    .eq("id", id);

  if (error) {
    if (error.code === "42P01" || error.message.includes("ghost_task_candidates")) {
      return NextResponse.json({ deleted: true, migrationPending: true });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
