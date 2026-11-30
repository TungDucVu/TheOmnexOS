import { notFound, redirect } from "next/navigation";
import { OmnexAppShell } from "@/components/workspace/omnex-app-shell";
import { isGeminiConfigured } from "@/lib/env";
import {
  PREVIEW_APP_WORKSPACES,
  PREVIEW_KNOWLEDGE,
  PREVIEW_TASKS,
  type GhostCandidateRecord,
  type KnowledgeRecord,
  type TaskRecord,
  type VaultRuleRecord,
  type WorkspaceRecord,
} from "@/lib/sample-data";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import {
  isWorkspaceSection,
  slugifyWorkspaceName,
  workspacePath,
} from "@/lib/workspace-routing";

function getPreviewWorkspaceRecords(): WorkspaceRecord[] {
  return PREVIEW_APP_WORKSPACES.map((ws) => ({
    id: ws.id,
    user_id: "preview",
    name: ws.name,
    tone_of_voice: ws.tone,
    created_at: "2026-10-01T00:00:00.000Z",
  }));
}

export default async function WorkspaceSectionPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; section: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const [{ slug: workspaceSlug, section }, query, auth] = await Promise.all([
    params,
    searchParams,
    getAuthenticatedUser(),
  ]);

  if (!isWorkspaceSection(section)) {
    notFound();
  }

  const geminiConfigured = isGeminiConfigured();

  if (!auth.configured || query.preview === "1") {
    const previewWorkspaces = getPreviewWorkspaceRecords();
    let matched = previewWorkspaces.find(
      (ws) => slugifyWorkspaceName(ws.name) === workspaceSlug
    );
    if (!matched) {
      const displayName = workspaceSlug
        .split("-")
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ");
      matched = {
        id: `preview-${workspaceSlug}`,
        user_id: "preview",
        name: displayName || "My Workspace",
        tone_of_voice: "Balanced, workspace-grounded drafts",
        created_at: new Date().toISOString(),
      };
      previewWorkspaces.unshift(matched);
    }

    return (
      <OmnexAppShell
        initialWorkspaces={previewWorkspaces}
        initialKnowledge={PREVIEW_KNOWLEDGE}
        initialTasks={PREVIEW_TASKS}
        activeWorkspaceId={matched.id}
        activeSection={section}
        userEmail={null}
        supabaseConfigured={false}
        geminiConfigured={geminiConfigured}
      />
    );
  }

  if (!auth.user || !auth.supabase) {
    redirect(`/login?next=/${workspaceSlug}/${section}`);
  }

  // All queries execute under the authenticated user's JWT so PostgreSQL RLS enforces isolation.
  const [wsRes, knRes, taskRes, candidateRes, vaultRuleRes] = await Promise.all([
    auth.supabase
      .from("workspaces")
      .select("id, user_id, name, tone_of_voice, created_at, updated_at")
      .order("created_at", { ascending: true }),
    auth.supabase
      .from("knowledge_items")
      .select("id, workspace_id, title, content, source_type, created_at")
      .order("created_at", { ascending: false }),
    auth.supabase
      .from("tasks")
      .select(
        "id, workspace_id, title, due_date, priority, status, source_snippet, is_ai_suggested, created_at"
      )
      .order("created_at", { ascending: false }),
    auth.supabase
      .from("ghost_task_candidates")
      .select(
        "id, workspace_id, source_id, accepted_task_id, item_type, title, original_title, owner, due_date, raw_deadline_text, normalized_due_iso, deadline_certainty, is_conditional, condition_trigger, confidence, confidence_reason, evidence_verified, priority, source_snippet, original_snippet, review_status, dismiss_reason, user_edited, fingerprint, created_at, updated_at"
      )
      .order("created_at", { ascending: false }),
    auth.supabase
      .from("vault_rules")
      .select(
        "id, workspace_id, source_doc_id, rule_type, applies_to, title, original_title, trigger_condition, expected_action, default_owner, default_owner_id, source_snippet, original_snippet, evidence_verified, review_status, is_active, is_stale, user_edited, source_content_hash, fingerprint, created_at, updated_at"
      )
      .order("created_at", { ascending: false }),
  ]);

  const workspaces = (wsRes.data ?? []) as WorkspaceRecord[];
  if (workspaces.length === 0) {
    redirect("/signup");
  }

  const matched = workspaces.find(
    (ws) => slugifyWorkspaceName(ws.name) === workspaceSlug
  );
  if (!matched) {
    redirect(workspacePath(workspaces[0].name, section));
  }

  const initialGhostCandidates = candidateRes.error
    ? []
    : ((candidateRes.data ?? []) as GhostCandidateRecord[]);
  const initialVaultRules = vaultRuleRes.error
    ? []
    : ((vaultRuleRes.data ?? []) as VaultRuleRecord[]);

  return (
    <OmnexAppShell
      initialWorkspaces={workspaces}
      initialKnowledge={(knRes.data ?? []) as KnowledgeRecord[]}
      initialTasks={(taskRes.data ?? []) as TaskRecord[]}
      initialGhostCandidates={initialGhostCandidates}
      initialVaultRules={initialVaultRules}
      activeWorkspaceId={matched.id}
      activeSection={section}
      userEmail={auth.user.email ?? null}
      supabaseConfigured={true}
      geminiConfigured={geminiConfigured}
    />
  );
}
