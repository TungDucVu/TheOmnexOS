import { redirect } from "next/navigation";
import { PREVIEW_APP_WORKSPACES, type WorkspaceRecord } from "@/lib/sample-data";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { workspacePath } from "@/lib/workspace-routing";

export default async function WorkspaceEntryRedirect({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const [{ user, supabase, configured }, params] = await Promise.all([
    getAuthenticatedUser(),
    searchParams,
  ]);

  if (!configured) {
    const target =
      PREVIEW_APP_WORKSPACES.find((w) => w.id === params.id) ??
      PREVIEW_APP_WORKSPACES[0];
    redirect(workspacePath(target.name, "workspace"));
  }

  if (!user || !supabase) {
    redirect("/login?next=/workspace");
  }

  const { data } = await supabase
    .from("workspaces")
    .select("id, name")
    .order("created_at", { ascending: true });

  const workspaces = (data ?? []) as Pick<WorkspaceRecord, "id" | "name">[];
  if (workspaces.length === 0) {
    redirect("/onboarding");
  }

  const target = workspaces.find((w) => w.id === params.id) ?? workspaces[0];
  redirect(workspacePath(target.name, "workspace"));
}
