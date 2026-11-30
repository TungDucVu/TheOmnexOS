import { NextResponse } from "next/server";
import { z } from "zod";
import {
  vaultRuleBatchCreateSchema,
  vaultRuleUpdateSchema,
} from "@/lib/ai/schemas";
import { getAuthenticatedUser } from "@/lib/supabase/server";

const uuidSchema = z.string().uuid();

const VAULT_RULE_SELECT = [
  "id",
  "workspace_id",
  "source_doc_id",
  "rule_type",
  "applies_to",
  "title",
  "original_title",
  "trigger_condition",
  "expected_action",
  "default_owner",
  "default_owner_id",
  "source_snippet",
  "original_snippet",
  "evidence_verified",
  "review_status",
  "is_active",
  "is_stale",
  "user_edited",
  "source_content_hash",
  "fingerprint",
  "created_at",
  "updated_at",
].join(", ");

export async function GET(request: Request) {
  const { user, supabase, configured } = await getAuthenticatedUser();
  if (!configured) {
    return NextResponse.json({ rules: [] });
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
    .from("vault_rules")
    .select(VAULT_RULE_SELECT)
    .order("created_at", { ascending: false });

  if (workspaceId) {
    query = query.eq("workspace_id", workspaceId);
  }

  const { data, error } = await query;
  if (error) {
    if (error.code === "42P01" || error.message.includes("vault_rules")) {
      return NextResponse.json({ rules: [], migrationPending: true });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ rules: data ?? [] });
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
  const parsed = vaultRuleBatchCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid payload" },
      { status: 400 }
    );
  }

  // Every newly extracted rule ALWAYS starts inactive & pending_review (human approval gate)
  const rows = parsed.data.rules.map((r) => ({
    workspace_id: parsed.data.workspaceId,
    source_doc_id: r.sourceDocId,
    rule_type: r.ruleType,
    applies_to: r.appliesTo,
    title: r.title,
    original_title: r.originalTitle ?? r.title,
    trigger_condition: r.triggerCondition,
    expected_action: r.expectedAction,
    default_owner: r.defaultOwner ?? null,
    default_owner_id: r.defaultOwnerId ?? null,
    source_snippet: r.sourceSnippet,
    original_snippet: r.originalSnippet ?? r.sourceSnippet,
    evidence_verified: r.evidenceVerified,
    review_status: "pending_review",
    is_active: false,
    is_stale: false,
    user_edited: false,
    source_content_hash: r.sourceContentHash,
    fingerprint: r.fingerprint,
  }));

  const { data, error } = await supabase
    .from("vault_rules")
    .insert(rows)
    .select(VAULT_RULE_SELECT);

  if (error) {
    if (error.code === "42P01" || error.message.includes("vault_rules")) {
      return NextResponse.json({ rules: [], migrationPending: true });
    }
    if (error.code === "23505") {
      const fps = rows.map((r) => r.fingerprint);
      const { data: existing } = await supabase
        .from("vault_rules")
        .select(VAULT_RULE_SELECT)
        .eq("workspace_id", parsed.data.workspaceId)
        .in("fingerprint", fps);
      return NextResponse.json({ rules: existing ?? [], deduplicated: true });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ rules: data ?? [] }, { status: 201 });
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
  const parsed = vaultRuleUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid payload" },
      { status: 400 }
    );
  }

  // original_title and original_snippet are immutable and never patched
  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (parsed.data.ruleType !== undefined) updates.rule_type = parsed.data.ruleType;
  if (parsed.data.appliesTo !== undefined) updates.applies_to = parsed.data.appliesTo;
  if (parsed.data.title !== undefined) updates.title = parsed.data.title;
  if (parsed.data.triggerCondition !== undefined) {
    updates.trigger_condition = parsed.data.triggerCondition;
  }
  if (parsed.data.expectedAction !== undefined) {
    updates.expected_action = parsed.data.expectedAction;
  }
  if (parsed.data.defaultOwner !== undefined) {
    updates.default_owner = parsed.data.defaultOwner;
  }
  if (parsed.data.reviewStatus !== undefined) {
    updates.review_status = parsed.data.reviewStatus;
  }
  if (parsed.data.isActive !== undefined) {
    updates.is_active = parsed.data.isActive;
  }
  if (parsed.data.isStale !== undefined) {
    updates.is_stale = parsed.data.isStale;
  }
  if (parsed.data.userEdited !== undefined) {
    updates.user_edited = parsed.data.userEdited;
  }

  const { data, error } = await supabase
    .from("vault_rules")
    .update(updates)
    .eq("id", parsed.data.id)
    .select(VAULT_RULE_SELECT)
    .single();

  if (error) {
    if (error.code === "42P01" || error.message.includes("vault_rules")) {
      return NextResponse.json({ rule: null, migrationPending: true });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ rule: data });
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
    return NextResponse.json({ error: "Invalid rule ID" }, { status: 400 });
  }

  const { error } = await supabase.from("vault_rules").delete().eq("id", id);
  if (error) {
    if (error.code === "42P01" || error.message.includes("vault_rules")) {
      return NextResponse.json({ deleted: true, migrationPending: true });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
