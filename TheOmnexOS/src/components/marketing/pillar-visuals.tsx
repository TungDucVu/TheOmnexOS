import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Quiet architectural bento cell — clean surface step on hover, no colored wash.
 */
export function SpotlightCell({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex h-full flex-col gap-6 bg-card/50 transition-colors duration-150 hover:bg-card",
        className
      )}
    >
      {children}
    </div>
  );
}

/**
 * 1. Multi-Workspace PostgreSQL RLS Isolation diagram.
 */
export function IsolationVisual() {
  return (
    <div className="surface-rim rounded-lg border border-border bg-background p-4">
      <div className="grid grid-cols-11 items-center gap-2 text-xs">
        <div className="col-span-5 flex flex-col gap-1 rounded-md border border-primary/40 bg-secondary p-3">
          <span className="font-medium text-foreground">Agency — Nova</span>
          <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
            ws_id: 1111...
          </span>
        </div>

        <div className="col-span-1 flex flex-col items-center justify-center gap-1">
          <span className="h-4 w-px bg-border" />
          <span className="flex size-6 items-center justify-center rounded-md border border-border bg-card text-muted-foreground">
            <Lock className="size-3" strokeWidth={1.5} />
          </span>
          <span className="h-4 w-px bg-border" />
        </div>

        <div className="col-span-5 flex flex-col gap-1 rounded-md border border-border bg-muted/60 p-3 opacity-65">
          <span className="font-medium text-muted-foreground">
            Sales — Acme Corp
          </span>
          <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
            ws_id: 2222...
          </span>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-border pt-2 font-mono text-[11px] text-muted-foreground">
        <span>auth.uid() = user_id</span>
        <span className="text-[#4cc38a]">0 cross-tenant leaks</span>
      </div>
    </div>
  );
}

/**
 * 2. Ghost Task Detector extraction diagram (unstructured email -> structured task).
 */
export function GhostTaskVisual() {
  return (
    <div className="surface-rim rounded-lg border border-border bg-background p-4">
      <div className="flex flex-col gap-3">
        <div className="rounded-md border border-border bg-muted/60 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
          &ldquo;Please{" "}
          <span className="rounded bg-primary/20 px-1 py-0.5 text-foreground">
            send the CPA optimization plan
          </span>{" "}
          by Thursday 3 PM.&rdquo;
        </div>

        <div className="flex items-center justify-between gap-2 rounded-md border border-border bg-secondary px-3 py-2 text-xs">
          <span className="truncate font-medium text-foreground">
            Send remarketing CPA plan
          </span>
          <span className="shrink-0 font-mono text-[11px] tabular-nums text-primary">
            Thu · 15:00
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * 3. Brain Vault workspace-scoped document stack.
 */
export function BrainVaultVisual() {
  return (
    <div className="surface-rim rounded-lg border border-border bg-background p-4">
      <div className="flex flex-col gap-2">
        {[
          { name: "Q4_Campaign_Brief.md", tag: "Voice: Detailed" },
          { name: "Team_Pricing_2026.txt", tag: "pgvector ready" },
        ].map((doc, idx) => (
          <div
            key={doc.name}
            className={cn(
              "flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-xs",
              idx === 0
                ? "border-border bg-secondary text-foreground"
                : "border-border bg-muted/40 text-muted-foreground"
            )}
          >
            <span className="truncate font-mono">{doc.name}</span>
            <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
              {doc.tag}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * 4. 3-Tier Infrastructure Autonomy topology.
 */
export function InfraVisual() {
  const tiers = [
    { label: "VPS · Docker", active: true },
    { label: "Cloud VPC", active: false },
    { label: "On-Premise", active: false },
  ];

  return (
    <div className="surface-rim rounded-lg border border-border bg-background p-4">
      <div className="grid grid-cols-3 gap-2">
        {tiers.map((tier) => (
          <div
            key={tier.label}
            className={cn(
              "flex flex-col items-center gap-1 rounded-md border px-2 py-3 text-center",
              tier.active
                ? "border-primary/40 bg-secondary text-foreground"
                : "border-border bg-muted/40 text-muted-foreground"
            )}
          >
            <span
              className={cn(
                "size-1.5 rounded-full",
                tier.active ? "bg-primary" : "bg-muted-foreground/40"
              )}
            />
            <span className="font-mono text-[11px] font-medium">
              {tier.label}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-border pt-2 font-mono text-[11px] text-muted-foreground">
        <span>output: &quot;standalone&quot;</span>
        <span>No vendor lock-in</span>
      </div>
    </div>
  );
}
