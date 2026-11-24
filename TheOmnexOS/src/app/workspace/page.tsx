import { redirect } from "next/navigation";
import { WorkspaceShell } from "@/components/workspace/workspace-shell";
import { isGeminiConfigured } from "@/lib/env";
import {
  PREVIEW_KNOWLEDGE,
  PREVIEW_TASKS,
  PREVIEW_WORKSPACES,
  type KnowledgeRecord,
  type TaskRecord,
  type WorkspaceRecord,
} from "@/lib/sample-data";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export default async function WorkspacePage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const [{ user, supabase, configured }, params] = await Promise.all([
    getAuthenticatedUser(),
    searchParams,
  ]);
  const geminiConfigured = isGeminiConfigured();

  if (!configured) {
    return (
      <WorkspaceShell
        initialWorkspaces={PREVIEW_WORKSPACES}
        initialKnowledge={PREVIEW_KNOWLEDGE}
        initialTasks={PREVIEW_TASKS}
        initialSelectedId={params.id}
        userEmail={null}
        supabaseConfigured={false}
        geminiConfigured={geminiConfigured}
      />
    );
  }

  if (!user || !supabase) {
    redirect("/login?next=/workspace");
  }

  // All queries execute under the authenticated user's JWT so PostgreSQL RLS enforces isolation.
  const [wsRes, knRes, taskRes] = await Promise.all([
    supabase
      .from("workspaces")
      .select("id, user_id, name, tone_of_voice, created_at, updated_at")
      .order("created_at", { ascending: true }),
    supabase
      .from("knowledge_items")
      .select("id, workspace_id, title, content, source_type, created_at")
      .order("created_at", { ascending: false }),
    supabase
      .from("tasks")
      .select(
        "id, workspace_id, title, due_date, priority, status, source_snippet, is_ai_suggested, created_at"
      )
      .order("created_at", { ascending: false }),
  ]);

  const workspaces = (wsRes.data ?? []) as WorkspaceRecord[];
  if (workspaces.length === 0) {
    redirect("/onboarding");
  }

  return (
    <WorkspaceShell
      initialWorkspaces={workspaces}
      initialKnowledge={(knRes.data ?? []) as KnowledgeRecord[]}
      initialTasks={(taskRes.data ?? []) as TaskRecord[]}
      initialSelectedId={params.id}
      userEmail={user.email ?? null}
      supabaseConfigured={true}
      geminiConfigured={geminiConfigured}
    />
  );
}
