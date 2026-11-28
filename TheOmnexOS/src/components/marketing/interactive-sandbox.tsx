"use client";

import { OmnexAppShell } from "@/components/workspace/omnex-app-shell";
import type { WorkspaceRecord } from "@/lib/sample-data";

const HERO_DEMO_WORKSPACES: WorkspaceRecord[] = [
  {
    id: "hero-personal",
    user_id: "hero-demo",
    name: "Alex's personal",
    tone_of_voice: "Direct, calm, grounded in personal notes",
    created_at: "2026-10-27T09:00:00.000Z",
  },
  {
    id: "hero-company",
    user_id: "hero-demo",
    name: "Acme Corp",
    tone_of_voice: "Crisp, structured, company policy-grounded",
    created_at: "2026-10-27T09:00:00.000Z",
  },
];

export function InteractiveSandbox() {
  return (
    <OmnexAppShell
      embedded
      initialWorkspaces={HERO_DEMO_WORKSPACES}
      initialKnowledge={[]}
      initialTasks={[]}
      activeWorkspaceId={HERO_DEMO_WORKSPACES[0].id}
      activeSection="incoming_threads"
      userEmail={null}
      supabaseConfigured={false}
      geminiConfigured={false}
    />
  );
}
