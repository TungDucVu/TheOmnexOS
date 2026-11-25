"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Compass,
  KeyRound,
  Layers,
  ScanText,
  Search,
  Zap,
} from "lucide-react";
import {
  CommandPalette,
  type CommandAction,
} from "@/components/command-palette";
import { Kbd } from "@/components/ui/kbd";

export function MarketingCommand() {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const actions = useMemo<CommandAction[]>(
    () => [
      {
        id: "onboarding",
        group: "Quick start",
        label: "60s workspace setup",
        hint: "/onboarding",
        icon: Zap,
        onSelect: () => router.push("/onboarding"),
      },
      {
        id: "workspace",
        group: "Quick start",
        label: "Open workspace",
        hint: "/workspace",
        icon: Layers,
        onSelect: () => router.push("/workspace"),
      },
      {
        id: "login",
        group: "Quick start",
        label: "Sign in or sign up",
        hint: "/login",
        icon: KeyRound,
        onSelect: () => router.push("/login"),
      },
      {
        id: "why",
        group: "On this page",
        label: "Why TheOmnexOS",
        hint: "#why",
        icon: ScanText,
        onSelect: () => {
          document
            .getElementById("why")
            ?.scrollIntoView({ behavior: "smooth" });
        },
      },
      {
        id: "workflows",
        group: "On this page",
        label: "Daily workflows",
        hint: "#workflows",
        icon: Compass,
        onSelect: () => {
          document
            .getElementById("workflows")
            ?.scrollIntoView({ behavior: "smooth" });
        },
      },
      {
        id: "use-cases",
        group: "On this page",
        label: "Use cases",
        hint: "#use-cases",
        icon: Compass,
        onSelect: () => {
          document
            .getElementById("use-cases")
            ?.scrollIntoView({ behavior: "smooth" });
        },
      },
      {
        id: "privacy",
        group: "On this page",
        label: "Privacy & Security",
        hint: "#privacy",
        icon: KeyRound,
        onSelect: () => {
          document
            .getElementById("privacy")
            ?.scrollIntoView({ behavior: "smooth" });
        },
      },
    ],
    [router]
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="hidden h-8 items-center gap-2 rounded-lg border border-border bg-secondary/50 px-3 text-xs text-muted-foreground transition-colors duration-150 hover:border-white/15 hover:text-foreground sm:inline-flex"
        aria-label="Open command palette"
      >
        <Search className="size-3.5" strokeWidth={1.5} />
        <span>Search</span>
        <span className="flex items-center gap-1">
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </span>
      </button>

      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        actions={actions}
        placeholder="Search commands"
      />
    </>
  );
}
