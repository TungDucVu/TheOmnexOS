"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  IntegrationCard,
  type IntegrationCategory,
  type IntegrationItem,
} from "@/components/marketing/integration-card";
import { cn } from "@/lib/utils";

type FilterOption = "All" | IntegrationCategory;

const FILTER_OPTIONS: readonly FilterOption[] = [
  "All",
  "Communication",
  "Knowledge",
  "Project management",
];

const INTEGRATIONS: readonly IntegrationItem[] = [
  {
    id: "brain-vault",
    name: "Brain Vault",
    scope: "Notes, files & threads",
    description:
      "Store client briefs, notes, and pasted threads inside each private workspace.",
    category: "Knowledge",
    status: "Available",
  },
  {
    id: "google",
    name: "Google Workspace",
    scope: "Gmail · Calendar · Drive",
    description:
      "Connect email threads, meeting schedules, and shared folders in one place.",
    category: "Communication",
    status: "Coming soon",
  },
  {
    id: "microsoft",
    name: "Microsoft 365",
    scope: "Outlook · Calendar",
    description:
      "Sync Outlook conversations and calendar reviews into active workspaces.",
    category: "Communication",
    status: "Coming soon",
  },
  {
    id: "slack",
    name: "Slack",
    scope: "Channels & threads",
    description:
      "Capture client decisions and follow-ups directly from team channels.",
    category: "Communication",
    status: "Coming soon",
  },
  {
    id: "notion",
    name: "Notion",
    scope: "Pages & wikis",
    description:
      "Bring team playbooks and workspace docs into your private Brain Vault.",
    category: "Knowledge",
    status: "Coming soon",
  },
  {
    id: "jira-asana",
    name: "Jira & Asana",
    scope: "Issues & tasks",
    description:
      "Turn project updates into tracked tasks and weekly client recaps.",
    category: "Project management",
    status: "Coming soon",
  },
];

const NO_MIGRATION_PILLARS = [
  {
    title: "Keep your workflow",
    detail:
      "Build on the tools your team already uses instead of starting over.",
  },
  {
    title: "Start small",
    detail:
      "Begin with one client or project, then expand at your own pace.",
  },
  {
    title: "Bring context together",
    detail:
      "Give Omnex the information it needs to connect conversations, knowledge, and follow-ups.",
  },
] as const;

export function IntegrationEcosystem() {
  const [selectedFilter, setSelectedFilter] = useState<FilterOption>("All");

  const visibleItems =
    selectedFilter === "All"
      ? INTEGRATIONS
      : INTEGRATIONS.filter((item) => item.category === selectedFilter);

  return (
    <div className="flex flex-col gap-8">
      {/* Category Filter Button Group (semantic aria-pressed, wraps cleanly on mobile) */}
      <div
        role="group"
        aria-label="Filter integrations by category"
        className="flex flex-wrap items-center gap-2"
      >
        {FILTER_OPTIONS.map((option) => {
          const isActive = selectedFilter === option;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={isActive}
              onClick={() => setSelectedFilter(option)}
              className={cn(
                "cursor-pointer rounded-md border px-3 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                isActive
                  ? "border-primary/45 bg-card/70 text-foreground"
                  : "border-border bg-card/30 text-muted-foreground hover:bg-card/60 hover:text-foreground"
              )}
            >
              {option}
            </button>
          );
        })}
      </div>

      {/* Unified Hairline Container: Integration Grid + 3-Pillar Strip Below */}
      <div className="flex flex-col">
        <div className="grid grid-cols-3 border-t border-l border-border">
          {visibleItems.map((item) => (
            <IntegrationCard key={item.id} item={item} />
          ))}
        </div>

        {/* 3-Pillar No-Migration Strip (placed after grid) */}
        <div className="grid grid-cols-3 border-l border-border">
          {NO_MIGRATION_PILLARS.map((pillar) => (
            <div
              key={pillar.title}
              className="flex min-w-0 flex-col gap-1 border-r border-b border-border bg-background p-3 sm:gap-1.5 sm:px-5 sm:py-5"
            >
              <h3 className="text-[11px] leading-tight font-medium text-foreground sm:text-sm">
                {pillar.title}
              </h3>
              <p className="text-[10px] leading-snug text-muted-foreground sm:text-xs sm:leading-relaxed">
                {pillar.detail}
              </p>
            </div>
          ))}
        </div>

        {/* Subtle Bottom Action Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-x border-b border-border bg-card/20 px-5 py-3 text-xs">
          <span className="text-muted-foreground">
            Start with Brain Vault today. Native tool connectors roll out progressively.
          </span>
          <Link
            href="/workspace"
            className="inline-flex items-center gap-1 font-medium text-foreground transition-colors duration-150 hover:text-primary"
          >
            <span>Explore live workspace</span>
            <ArrowRight className="size-3.5" strokeWidth={1.75} />
          </Link>
        </div>
      </div>
    </div>
  );
}
