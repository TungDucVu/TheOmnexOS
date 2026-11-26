"use client";

import { useState } from "react";
import Image from "next/image";
import {
  AlertTriangle,
  Check,
  Lock,
  UserCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * 3 bespoke Privacy & Trust miniature UI figures for Section 4.
 * - FigStrictSeparation: Per-row hover highlight (Allowed = green, Blocked = red).
 * - FigNeverTrainsAi: Dramatic contrast — Unhovered (Standard AI exposed) vs Hovered (Full encryption, 100% yours, zero training, PII private).
 * - FigHumanInControl: Interactive Draft -> Approve gate (frozen).
 */

export function FigStrictSeparation() {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const rows = [
    { name: "Nova · Briefs", allowed: true },
    { name: "Acme · Pricing", allowed: false },
    { name: "Solo · Notes", allowed: false },
  ] as const;

  return (
    <div className="relative flex h-44 w-full flex-col items-center justify-center overflow-hidden rounded-lg border border-border bg-[#0b0c0f] px-4 py-4 select-none">
      <div className="flex w-full max-w-[272px] flex-col overflow-hidden rounded-lg border border-border bg-[#121318]">
        <div className="flex items-center justify-between border-b border-border bg-[#0e0f13] px-3 py-1.5 font-mono text-[9px] text-muted-foreground">
          <span>Active session: Nova</span>
          <span>Scope check</span>
        </div>

        <div className="flex flex-col divide-y divide-border/70">
          {rows.map((row, idx) => {
            const isHovered = hoveredIdx === idx;
            const someOtherHovered = hoveredIdx !== null && !isHovered;

            return (
              <div
                key={row.name}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className={cn(
                  "flex cursor-pointer items-center justify-between px-3 py-2 text-[11px] transition-[background-color,opacity,color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  isHovered && row.allowed && "bg-primary/15 text-foreground",
                  isHovered && !row.allowed && "bg-[#e5484d]/10 text-foreground",
                  !isHovered && row.allowed && "bg-[#15161f] text-foreground",
                  !isHovered && !row.allowed && "text-muted-foreground",
                  someOtherHovered && "opacity-45"
                )}
              >
                <span className="flex items-center gap-2">
                  {row.allowed ? (
                    <span
                      className={cn(
                        "size-1.5 rounded-full transition-colors duration-250",
                        isHovered ? "bg-[#4cc38a]" : "bg-primary"
                      )}
                    />
                  ) : (
                    <Lock
                      className={cn(
                        "size-2.5 transition-colors duration-250",
                        isHovered
                          ? "text-[#e5484d]"
                          : "text-muted-foreground/70"
                      )}
                      strokeWidth={1.75}
                    />
                  )}
                  <span className={row.allowed || isHovered ? "font-medium" : ""}>
                    {row.name}
                  </span>
                </span>

                <span
                  className={cn(
                    "font-mono text-[9px] transition-colors duration-250",
                    isHovered && row.allowed && "text-[#4cc38a]",
                    isHovered && !row.allowed && "text-[#e5484d]",
                    !isHovered && "text-muted-foreground/80"
                  )}
                >
                  {row.allowed ? "Allowed" : "Blocked"}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function FigNeverTrainsAi() {
  const [protectedMode, setProtectedMode] = useState(false);

  const items = [
    {
      label: "Encryption",
      exposed: "Unencrypted",
      safe: "Full AES-256",
    },
    {
      label: "Data ownership",
      exposed: "Vendor-owned",
      safe: "100% yours",
    },
    {
      label: "Public AI training",
      exposed: "ON · Shared",
      safe: "OFF · Zero",
    },
    {
      label: "Client & PII data",
      exposed: "Exposed",
      safe: "Private · Sealed",
    },
  ] as const;

  return (
    <div
      onMouseEnter={() => setProtectedMode(true)}
      onMouseLeave={() => setProtectedMode(false)}
      className="relative flex h-44 w-full flex-col items-center justify-center overflow-hidden rounded-lg border border-border bg-[#0b0c0f] px-3.5 py-3 select-none"
    >
      <div
        className={cn(
          "flex w-full max-w-[276px] flex-col overflow-hidden rounded-lg border bg-[#121318] transition-colors duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]",
          protectedMode ? "border-[#4cc38a]/45" : "border-border"
        )}
      >
        {/* Top Mode Status Bar */}
        <div
          className={cn(
            "flex items-center justify-between border-b px-3 py-1.5 font-mono text-[9px] transition-colors duration-350",
            protectedMode
              ? "border-[#4cc38a]/20 bg-[#4cc38a]/10 text-[#4cc38a]"
              : "border-border bg-[#0e0f13] text-muted-foreground"
          )}
        >
          <span className="inline-flex items-center gap-1.5 font-medium">
            {protectedMode ? (
              <>
                <Image
                  src="/brand/theomnex-mark.png"
                  alt="TheOmnexOS"
                  width={12}
                  height={12}
                  className="size-3 shrink-0 object-contain"
                />
                <span>
                  <span className="text-primary">TheOmnexOS</span> · Protected
                </span>
              </>
            ) : (
              <>
                <AlertTriangle
                  className="size-3 text-[#e5484d]"
                  strokeWidth={1.75}
                />
                <span>Standard AI · Exposed</span>
              </>
            )}
          </span>
          <span>{protectedMode ? "Safe" : "At risk"}</span>
        </div>

        {/* 4 Compact Protection Rows */}
        <div className="flex flex-col divide-y divide-border/60">
          {items.map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between px-3 py-1.5 text-[10px]"
            >
              <span className="text-muted-foreground">{item.label}</span>
              <span
                className={cn(
                  "font-mono text-[9.5px] font-medium transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  protectedMode ? "text-[#4cc38a]" : "text-muted-foreground"
                )}
              >
                {protectedMode ? item.safe : item.exposed}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function FigHumanInControl() {
  const [approved, setApproved] = useState(false);

  return (
    <div
      onMouseEnter={() => setApproved(true)}
      onMouseLeave={() => setApproved(false)}
      className="relative flex h-44 w-full flex-col items-center justify-center gap-2.5 overflow-hidden rounded-lg border border-border bg-[#0b0c0f] px-4 py-4 select-none"
    >
      <div
        className={cn(
          "flex w-full max-w-[272px] flex-col gap-2.5 rounded-lg border bg-[#13141a] p-3 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] transition-colors duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]",
          approved ? "border-primary/55" : "border-border"
        )}
      >
        <div className="flex items-center justify-between text-[10px]">
          <span className="flex items-center gap-1.5 font-medium text-foreground">
            <UserCheck
              className="size-3 text-primary"
              strokeWidth={1.75}
            />
            Reply draft
          </span>
          <span
            className={cn(
              "font-mono text-[9px] transition-colors duration-300",
              approved ? "text-primary" : "text-muted-foreground"
            )}
          >
            {approved ? "Approved by you" : "Waiting for review"}
          </span>
        </div>

        <p className="text-[11px] leading-snug text-muted-foreground">
          &ldquo;Sending the CPA plan by Thu 3 PM with logo v2.4 confirmed.&rdquo;
        </p>

        <div className="flex items-center justify-between border-t border-border pt-2">
          <span className="font-mono text-[9px] text-muted-foreground">
            {approved ? "Ready to send" : "Paused before send"}
          </span>
          <button
            type="button"
            onMouseEnter={() => setApproved(true)}
            onMouseLeave={() => setApproved(false)}
            onClick={() => setApproved((prev) => !prev)}
            className={cn(
              "press-tactile inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-medium transition-colors duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]",
              approved
                ? "border-[#4cc38a]/50 bg-[#4cc38a]/15 text-[#4cc38a]"
                : "border-primary/40 bg-primary/15 text-foreground hover:border-primary/70"
            )}
          >
            {approved ? (
              <>
                <Check className="size-2.5" strokeWidth={2.4} />
                Approved
              </>
            ) : (
              "Approve"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
