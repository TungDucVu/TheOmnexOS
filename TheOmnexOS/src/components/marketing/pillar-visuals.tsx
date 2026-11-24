"use client";

import { useState } from "react";
import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Raycast-inspired pointer spotlight wrapper for architectural bento cells.
 */
export function SpotlightCell({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  return (
    <div
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
      }}
      onMouseLeave={() => setPos(null)}
      className={cn(
        "relative overflow-hidden bg-card/45 transition-colors hover:bg-card/80",
        className
      )}
    >
      {pos ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            background: `radial-gradient(320px circle at ${pos.x}px ${pos.y}px, rgba(124, 107, 240, 0.11), transparent 70%)`,
          }}
        />
      ) : null}
      <div className="relative z-10 flex h-full flex-col gap-5">{children}</div>
    </div>
  );
}

/**
 * 1. Linear-style architectural diagram for Multi-Workspace PostgreSQL RLS Isolation.
 */
export function IsolationVisual() {
  return (
    <div className="surface-rim relative overflow-hidden rounded-lg border border-border bg-background/80 p-3.5">
      <div className="grid grid-cols-11 items-center gap-2 text-[11px]">
        <div className="col-span-5 flex flex-col gap-1.5 rounded-md border border-primary/35 bg-primary/10 p-2.5">
          <span className="font-medium text-foreground">Agency — Nova</span>
          <span className="font-mono text-[10px] text-primary">
            ws_id: 1111...
          </span>
          <div className="flex gap-1 pt-0.5">
            <span className="h-1 flex-1 rounded-full bg-primary/70" />
            <span className="h-1 w-5 rounded-full bg-primary/30" />
          </div>
        </div>

        <div className="col-span-1 flex flex-col items-center justify-center gap-1">
          <span className="h-4 w-px bg-border" />
          <span className="flex size-5 items-center justify-center rounded-full border border-border bg-card text-primary">
            <Lock className="size-2.5" />
          </span>
          <span className="h-4 w-px bg-border" />
        </div>

        <div className="col-span-5 flex flex-col gap-1.5 rounded-md border border-border bg-secondary/50 p-2.5 opacity-65">
          <span className="font-medium text-muted-foreground">
            Sales — Minh Phát
          </span>
          <span className="font-mono text-[10px] text-muted-foreground">
            ws_id: 2222...
          </span>
          <div className="flex gap-1 pt-0.5">
            <span className="h-1 flex-1 rounded-full bg-white/15" />
            <span className="h-1 w-4 rounded-full bg-white/10" />
          </div>
        </div>
      </div>

      <div className="mt-2.5 flex items-center justify-between border-t border-border pt-2 font-mono text-[10px] text-muted-foreground">
        <span>POLICY: auth.uid() = user_id</span>
        <span className="text-emerald-400">0 cross-tenant leak</span>
      </div>
    </div>
  );
}

/**
 * 2. Ghost Task Detector pipeline visual (unstructured text -> structured Zod task).
 */
export function GhostTaskVisual() {
  return (
    <div className="surface-rim relative overflow-hidden rounded-lg border border-border bg-background/80 p-3.5">
      <div className="flex flex-col gap-2.5">
        <div className="rounded-md border border-border bg-secondary/45 px-2.5 py-2 text-[11px] leading-relaxed text-muted-foreground">
          &ldquo;Thứ Năm trước 15h em{" "}
          <span className="rounded bg-primary/20 px-1 py-0.5 text-foreground">
            gửi lại phương án tối ưu CPA
          </span>{" "}
          giúp anh nhé.&rdquo;
        </div>

        <svg
          viewBox="0 0 280 22"
          className="h-5 w-full"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M40 0 V11 H240 V22"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="1"
          />
          <path
            d="M40 0 V11 H240 V22"
            stroke="#7c6bf0"
            strokeWidth="1.25"
            className="animate-wire-pulse"
          />
          <circle cx="40" cy="2" r="2.2" fill="#7c6bf0" />
          <circle cx="240" cy="20" r="2.2" fill="#7c6bf0" />
        </svg>

        <div className="flex items-center justify-between gap-2 rounded-md border border-primary/30 bg-card px-2.5 py-2 text-[11px]">
          <span className="truncate font-medium text-foreground">
            Gửi phương án tối ưu ngân sách CPA
          </span>
          <span className="shrink-0 font-mono text-[10px] text-primary">
            T5 · 15:00
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * 3. Brain Vault context stack visual.
 */
export function BrainVaultVisual() {
  return (
    <div className="surface-rim relative overflow-hidden rounded-lg border border-border bg-background/80 p-3.5">
      <div className="flex flex-col gap-2">
        {[
          { name: "Brief_Chien_Dich_Q4.md", tag: "Tone: Tỉ mỉ" },
          { name: "Bang_Gia_Goi_Team_2026.txt", tag: "pgvector ready" },
        ].map((doc, idx) => (
          <div
            key={doc.name}
            className={cn(
              "flex items-center justify-between rounded-md border px-2.5 py-2 text-[11px]",
              idx === 0
                ? "border-white/12 bg-secondary/70 text-foreground"
                : "border-border bg-secondary/30 text-muted-foreground"
            )}
          >
            <span className="truncate font-mono">{doc.name}</span>
            <span className="shrink-0 rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-primary">
              {doc.tag}
            </span>
          </div>
        ))}
        <div className="flex items-center justify-between pt-1 font-mono text-[10px] text-muted-foreground">
          <span>Context scope: Active Workspace</span>
          <span className="text-foreground">Streaming Ready</span>
        </div>
      </div>
    </div>
  );
}

/**
 * 4. 3-Tier Infrastructure Autonomy topology visual.
 */
export function InfraVisual() {
  const tiers = [
    { label: "VPS · Docker", active: true },
    { label: "Cloud VPC", active: false },
    { label: "On-Premise", active: false },
  ];

  return (
    <div className="surface-rim relative overflow-hidden rounded-lg border border-border bg-background/80 p-3.5">
      <div className="flex items-center justify-between gap-2">
        {tiers.map((tier, idx) => (
          <div key={tier.label} className="flex flex-1 items-center gap-2">
            <div
              className={cn(
                "flex flex-1 flex-col items-center gap-1 rounded-md border px-2 py-2.5 text-center",
                tier.active
                  ? "border-primary/40 bg-primary/10 text-foreground"
                  : "border-border bg-secondary/40 text-muted-foreground"
              )}
            >
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  tier.active ? "bg-primary" : "bg-white/25"
                )}
              />
              <span className="font-mono text-[10px] font-medium">
                {tier.label}
              </span>
            </div>
            {idx < tiers.length - 1 ? (
              <svg
                viewBox="0 0 24 8"
                className="h-2 w-4 shrink-0"
                fill="none"
                aria-hidden="true"
              >
                <line
                  x1="0"
                  y1="4"
                  x2="24"
                  y2="4"
                  stroke="rgba(255,255,255,0.18)"
                  strokeWidth="1"
                />
                <line
                  x1="0"
                  y1="4"
                  x2="24"
                  y2="4"
                  stroke="#7c6bf0"
                  strokeWidth="1.25"
                  className="animate-wire-pulse"
                />
              </svg>
            ) : null}
          </div>
        ))}
      </div>
      <div className="mt-2.5 flex items-center justify-between border-t border-border pt-2 font-mono text-[10px] text-muted-foreground">
        <span>output: &quot;standalone&quot;</span>
        <span>Zero Vendor Lock-in</span>
      </div>
    </div>
  );
}
