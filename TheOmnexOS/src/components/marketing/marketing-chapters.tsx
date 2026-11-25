"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const IT_SPECS = [
  {
    label: "Database isolation",
    value: "PostgreSQL Row Level Security (auth.uid()) on every table",
  },
  {
    label: "Authentication",
    value: "Server-verified JWT sessions with zero service_role bypass",
  },
  {
    label: "Self-host ready",
    value: "Standalone Docker build for VPS, private Cloud VPC, or On-Premise",
  },
] as const;

export function PrivacyItToggle() {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-lg border border-border bg-card/40">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left text-xs font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
        aria-expanded={open}
      >
        <span className="inline-flex items-center gap-2">
          <ChevronRight
            className={cn(
              "size-3.5 transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]",
              open && "rotate-90"
            )}
            strokeWidth={1.5}
          />
          <span>For IT &amp; Security teams</span>
        </span>
        <span className="font-mono text-[11px] text-muted-foreground">
          PostgreSQL RLS · JWT · Self-host Docker
        </span>
      </button>

      {open ? (
        <div className="animate-pane-enter grid grid-cols-1 gap-6 border-t border-border p-5 md:grid-cols-3">
          {IT_SPECS.map((spec) => (
            <div key={spec.label} className="flex flex-col gap-1">
              <span className="font-mono text-[11px] text-foreground">
                {spec.label}
              </span>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {spec.value}
              </p>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
