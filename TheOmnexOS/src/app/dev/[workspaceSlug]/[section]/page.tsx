import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OmnexAppShell } from "@/components/workspace/omnex-app-shell";
import { isGeminiConfigured } from "@/lib/env";
import {
  PREVIEW_KNOWLEDGE,
  PREVIEW_TASKS,
  type WorkspaceRecord,
} from "@/lib/sample-data";
import {
  isWorkspaceSection,
  slugifyWorkspaceName,
} from "@/lib/workspace-routing";

export const metadata: Metadata = {
  title: "Dev · Workspace Sandbox | TheOmnexOS",
  description:
    "Unauthenticated developer sandbox for testing the main Personal Brain and Company Brain workspaces.",
};

function getDevWorkspaceRecords(): WorkspaceRecord[] {
  return [
    {
      id: "dev-personal",
      user_id: "dev-sandbox",
      name: "dev-personal",
      tone_of_voice: "Personal Brain · Direct, calm, grounded in your notes",
      created_at: "2026-10-01T00:00:00.000Z",
    },
    {
      id: "dev-company",
      user_id: "dev-sandbox",
      name: "dev-company",
      tone_of_voice: "Company Brain · Clear, concise, team-aligned",
      created_at: "2026-10-02T00:00:00.000Z",
    },
  ];
}

export default async function DevWorkspaceSectionPage({
  params,
}: {
  params: Promise<{ workspaceSlug: string; section: string }>;
}) {
  const { workspaceSlug, section } = await params;

  if (!isWorkspaceSection(section)) {
    notFound();
  }

  const devWorkspaces = getDevWorkspaceRecords();
  let matched = devWorkspaces.find(
    (ws) => slugifyWorkspaceName(ws.name) === workspaceSlug
  );

  if (!matched) {
    matched = {
      id: `dev-${workspaceSlug}`,
      user_id: "dev-sandbox",
      name: workspaceSlug,
      tone_of_voice: "Balanced, workspace-grounded drafts",
      created_at: new Date().toISOString(),
    };
    devWorkspaces.unshift(matched);
  }

  return (
    <OmnexAppShell
      initialWorkspaces={devWorkspaces}
      initialKnowledge={PREVIEW_KNOWLEDGE}
      initialTasks={PREVIEW_TASKS}
      activeWorkspaceId={matched.id}
      activeSection={section}
      userEmail={null}
      supabaseConfigured={false}
      geminiConfigured={isGeminiConfigured()}
      routePrefix="/dev"
    />
  );
}
