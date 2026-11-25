"use client";

import { useState } from "react";
import { Check, FileText, Lock, Shield } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Bespoke product-native miniature UI figures for TheOmnexOS (FIG 0.1 - FIG 0.3).
 * - FIG 0.1: Interactive left/right hover isolation chambers (hovered side = Active, other = Sealed).
 * - FIG 0.2: Frozen Ghost Task signal extraction diagram.
 * - FIG 0.3: Interactive live Voice Morph preview (hover/click Direct · Warm · Executive).
 */

const WORKSPACE_SIDES = [
  { id: "nova", name: "Nova", doc: "Q4_Brief.md" },
  { id: "acme", name: "Acme", doc: "Pricing.txt" },
] as const;

export function FigIsolationWireframe() {
  const [activeSide, setActiveSide] = useState<"nova" | "acme">("nova");

  return (
    <div
      aria-hidden="true"
      className="relative flex h-44 w-full items-center justify-center overflow-hidden rounded-lg border border-border bg-[#0b0c0f] px-3 py-4 select-none"
    >
      {/* Subtle architectural dot matrix backdrop */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(242,242,245,0.28) 1px, transparent 1px)",
          backgroundSize: "14px 14px",
        }}
      />

      <div className="relative grid w-full max-w-[300px] grid-cols-11 items-center gap-1.5">
        {/* Left: Nova */}
        {(() => {
          const isNovaActive = activeSide === "nova";
          return (
            <div
              onMouseEnter={() => setActiveSide("nova")}
              onClick={() => setActiveSide("nova")}
              className={cn(
                "col-span-5 flex cursor-pointer flex-col gap-2 rounded-lg border p-2.5 transition-[transform,opacity,border-color,background-color] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                isNovaActive
                  ? "-translate-y-0.5 border-primary/55 bg-[#14151b] opacity-100 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]"
                  : "border-border bg-[#101115] opacity-55 hover:opacity-80"
              )}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="flex items-center gap-1.5">
                  <span
                    className={cn(
                      "size-1.5 rounded-full transition-colors duration-300",
                      isNovaActive ? "bg-primary" : "bg-muted-foreground/50"
                    )}
                  />
                  <span
                    className={cn(
                      "text-[11px] font-medium transition-colors duration-300",
                      isNovaActive ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    {WORKSPACE_SIDES[0].name}
                  </span>
                </span>
                {isNovaActive ? (
                  <span className="font-mono text-[9px] text-[#4cc38a]">
                    Active
                  </span>
                ) : (
                  <Shield
                    className="size-2.5 text-muted-foreground/70"
                    strokeWidth={1.5}
                  />
                )}
              </div>

              <div
                className={cn(
                  "flex items-center gap-1.5 rounded border px-1.5 py-1 transition-colors duration-300",
                  isNovaActive
                    ? "border-white/[0.08] bg-[#0e0f13]"
                    : "border-white/[0.05] bg-[#0b0c0f]"
                )}
              >
                {isNovaActive ? (
                  <>
                    <FileText
                      className="size-2.5 shrink-0 text-primary"
                      strokeWidth={1.75}
                    />
                    <span className="truncate font-mono text-[9px] text-foreground/90">
                      {WORKSPACE_SIDES[0].doc}
                    </span>
                  </>
                ) : (
                  <>
                    <Lock
                      className="size-2.5 shrink-0 text-muted-foreground/60"
                      strokeWidth={1.5}
                    />
                    <span className="truncate font-mono text-[9px] text-muted-foreground">
                      Sealed
                    </span>
                  </>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <span
                  className={cn(
                    "h-1 rounded-full transition-colors duration-300",
                    isNovaActive ? "w-full bg-white/15" : "w-4/5 bg-white/[0.07]"
                  )}
                />
                <span
                  className={cn(
                    "h-1 rounded-full transition-colors duration-300",
                    isNovaActive ? "w-3/4 bg-white/10" : "w-1/2 bg-white/[0.05]"
                  )}
                />
              </div>
            </div>
          );
        })()}

        {/* Center: Isolation Seam & Lock Shield */}
        <div className="col-span-1 flex flex-col items-center justify-center gap-1.5">
          <span className="h-6 w-px border-l border-dashed border-white/20" />
          <span className="flex size-6 items-center justify-center rounded-full border border-primary/45 bg-primary/10 text-primary transition-colors duration-300">
            <Lock className="size-3" strokeWidth={1.75} />
          </span>
          <span className="h-6 w-px border-l border-dashed border-white/20" />
        </div>

        {/* Right: Acme */}
        {(() => {
          const isAcmeActive = activeSide === "acme";
          return (
            <div
              onMouseEnter={() => setActiveSide("acme")}
              onClick={() => setActiveSide("acme")}
              className={cn(
                "col-span-5 flex cursor-pointer flex-col gap-2 rounded-lg border p-2.5 transition-[transform,opacity,border-color,background-color] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                isAcmeActive
                  ? "-translate-y-0.5 border-primary/55 bg-[#14151b] opacity-100 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]"
                  : "border-border bg-[#101115] opacity-55 hover:opacity-80"
              )}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="flex items-center gap-1.5">
                  <span
                    className={cn(
                      "size-1.5 rounded-full transition-colors duration-300",
                      isAcmeActive ? "bg-primary" : "bg-muted-foreground/50"
                    )}
                  />
                  <span
                    className={cn(
                      "text-[11px] font-medium transition-colors duration-300",
                      isAcmeActive ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    {WORKSPACE_SIDES[1].name}
                  </span>
                </span>
                {isAcmeActive ? (
                  <span className="font-mono text-[9px] text-[#4cc38a]">
                    Active
                  </span>
                ) : (
                  <Shield
                    className="size-2.5 text-muted-foreground/70"
                    strokeWidth={1.5}
                  />
                )}
              </div>

              <div
                className={cn(
                  "flex items-center gap-1.5 rounded border px-1.5 py-1 transition-colors duration-300",
                  isAcmeActive
                    ? "border-white/[0.08] bg-[#0e0f13]"
                    : "border-white/[0.05] bg-[#0b0c0f]"
                )}
              >
                {isAcmeActive ? (
                  <>
                    <FileText
                      className="size-2.5 shrink-0 text-primary"
                      strokeWidth={1.75}
                    />
                    <span className="truncate font-mono text-[9px] text-foreground/90">
                      {WORKSPACE_SIDES[1].doc}
                    </span>
                  </>
                ) : (
                  <>
                    <Lock
                      className="size-2.5 shrink-0 text-muted-foreground/60"
                      strokeWidth={1.5}
                    />
                    <span className="truncate font-mono text-[9px] text-muted-foreground">
                      Sealed
                    </span>
                  </>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <span
                  className={cn(
                    "h-1 rounded-full transition-colors duration-300",
                    isAcmeActive ? "w-full bg-white/15" : "w-4/5 bg-white/[0.07]"
                  )}
                />
                <span
                  className={cn(
                    "h-1 rounded-full transition-colors duration-300",
                    isAcmeActive ? "w-3/4 bg-white/10" : "w-1/2 bg-white/[0.05]"
                  )}
                />
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}

/* FIG 0.2 — Ghost Task signal extraction (triggers strictly on hovering Marcus email card, no card sliding) */
export function FigGhostTaskWireframe() {
  const [isScanning, setIsScanning] = useState(false);

  return (
    <div
      aria-hidden="true"
      className="relative flex h-44 w-full items-center justify-center overflow-hidden rounded-lg border border-border bg-[#0b0c0f] px-3 py-4 select-none"
    >
      <div className="relative grid w-full max-w-[310px] grid-cols-12 items-center gap-1">
        {/* Left: Incoming Unstructured Email Card (hover trigger) */}
        <div
          onMouseEnter={() => setIsScanning(true)}
          onMouseLeave={() => setIsScanning(false)}
          className={cn(
            "col-span-5 flex cursor-pointer flex-col gap-2 rounded-lg border bg-[#121318] p-2.5 transition-colors duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
            isScanning ? "border-primary/50" : "border-border"
          )}
        >
          <div className="flex items-center justify-between border-b border-border pb-1.5">
            <span className="flex items-center gap-1.5">
              <span className="flex size-3.5 items-center justify-center rounded-full bg-secondary font-mono text-[8px] text-foreground">
                M
              </span>
              <span className="text-[10px] font-medium text-foreground">
                Marcus
              </span>
            </span>
            <span className="font-mono text-[8px] text-muted-foreground">
              5m
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="h-1 w-4/5 rounded-full bg-white/15" />
            {/* Highlighted commitment #1 */}
            <span
              className={cn(
                "h-1.5 w-full rounded-sm transition-colors duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]",
                isScanning ? "bg-primary/85" : "bg-primary/40"
              )}
            />
            <span className="h-1 w-3/4 rounded-full bg-white/10" />
            {/* Highlighted commitment #2 */}
            <span
              className={cn(
                "h-1.5 w-5/6 rounded-sm transition-colors delay-75 duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]",
                isScanning ? "bg-primary/70" : "bg-primary/25"
              )}
            />
          </div>
        </div>

        {/* Middle: Precision SVG Signal Traces */}
        <div className="col-span-2 flex items-center justify-center">
          <svg
            viewBox="0 0 44 72"
            fill="none"
            className="h-16 w-full overflow-visible"
          >
            {/* Base quiet guide paths */}
            <path
              d="M0 24 C16 24, 24 18, 44 18"
              stroke="rgba(242,242,245,0.14)"
              strokeWidth="1.2"
            />
            <path
              d="M0 50 C16 50, 24 54, 44 54"
              stroke="rgba(242,242,245,0.12)"
              strokeWidth="1.2"
            />
            {/* Smooth draw-in accent traces on Marcus hover */}
            <path
              d="M0 24 C16 24, 24 18, 44 18"
              stroke="#7c6bf0"
              strokeWidth="1.4"
              strokeDasharray="56"
              className={cn(
                "transition-[stroke-dashoffset] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:[stroke-dashoffset:0]",
                isScanning
                  ? "[stroke-dashoffset:0]"
                  : "[stroke-dashoffset:56]"
              )}
            />
            <path
              d="M0 50 C16 50, 24 54, 44 54"
              stroke="#7c6bf0"
              strokeOpacity="0.7"
              strokeWidth="1.4"
              strokeDasharray="56"
              className={cn(
                "transition-[stroke-dashoffset] delay-100 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:[stroke-dashoffset:0]",
                isScanning
                  ? "[stroke-dashoffset:0]"
                  : "[stroke-dashoffset:56]"
              )}
            />
          </svg>
        </div>

        {/* Right: 2 Extracted Structured Task Cards (rock-steady, no sideways slide) */}
        <div className="col-span-5 flex flex-col gap-2">
          <div
            className={cn(
              "flex flex-col gap-1 rounded-lg border bg-[#15161e] p-2 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] transition-colors delay-100 duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
              isScanning ? "border-primary/70" : "border-primary/30"
            )}
          >
            <div className="flex items-center gap-1.5">
              <span className="flex size-3 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary">
                <Check className="size-2" strokeWidth={2.5} />
              </span>
              <span className="truncate text-[10px] font-medium text-foreground">
                Send CPA plan
              </span>
            </div>
            <span className="pl-4 font-mono text-[9px] tabular-nums text-primary">
              Thu 15:00
            </span>
          </div>

          <div
            className={cn(
              "flex flex-col gap-1 rounded-lg border bg-[#121318] p-2 transition-colors delay-150 duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
              isScanning ? "border-primary/45" : "border-border"
            )}
          >
            <div className="flex items-center gap-1.5">
              <span
                className={cn(
                  "size-2 shrink-0 rounded-full border transition-colors delay-150 duration-300",
                  isScanning
                    ? "border-primary bg-primary"
                    : "border-muted-foreground/60"
                )}
              />
              <span className="truncate text-[10px] font-medium text-foreground/90">
                Verify logo v2.4
              </span>
            </div>
            <span className="pl-3.5 font-mono text-[9px] tabular-nums text-muted-foreground">
              Next week
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* FIG 0.3 — Interactive Voice Morph (hover or click to morph live reply) */
const VOICE_PROFILES = [
  {
    id: "direct",
    label: "Direct",
    bars: [0.45, 0.95, 0.65, 0.35],
    quote: "CPA plan arrives Thu 3 PM. Logo v2.4 is verified.",
    meta: "2 sentences · 9 words",
  },
  {
    id: "warm",
    label: "Warm",
    bars: [0.7, 0.6, 0.85, 0.75],
    quote:
      "Hi Marcus — I'll send the CPA plan by Thu 3 PM and confirm logo v2.4 for you.",
    meta: "Peer-to-peer · Friendly",
  },
  {
    id: "executive",
    label: "Executive",
    bars: [0.95, 0.85, 0.95, 0.55],
    quote:
      "Two updates: CPA plan locked for Thu 15:00; v2.4 banner audit complete.",
    meta: "Structured · Action-first",
  },
] as const;

export function FigSelfHostWireframe() {
  const [voiceId, setVoiceId] = useState<(typeof VOICE_PROFILES)[number]["id"]>(
    "direct"
  );
  const activeVoice =
    VOICE_PROFILES.find((v) => v.id === voiceId) ?? VOICE_PROFILES[0];

  return (
    <div
      aria-hidden="true"
      className="relative flex h-44 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-lg border border-border bg-[#0b0c0f] px-4 py-4 select-none"
    >
      {/* Top: Interactive Tone Selector */}
      <div className="flex items-center gap-1 rounded-lg border border-border bg-[#121318] p-1">
        {VOICE_PROFILES.map((voice) => {
          const isSelected = voice.id === activeVoice.id;
          return (
            <button
              key={voice.id}
              type="button"
              onMouseEnter={() => setVoiceId(voice.id)}
              onClick={() => setVoiceId(voice.id)}
              className={cn(
                "rounded-md px-2.5 py-1 text-[10px] font-medium transition-[background-color,color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
                isSelected
                  ? "bg-primary/20 text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {voice.label}
            </button>
          );
        })}
      </div>

      {/* Bottom: Live Morphed Reply Bubble + Voice Cadence Signature */}
      <div className="flex w-full max-w-[280px] flex-col gap-2 rounded-lg border border-white/[0.08] bg-[#13141a] p-3 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)]">
        <p
          key={activeVoice.id}
          className="animate-pane-enter min-h-[34px] text-[11px] leading-relaxed text-foreground"
        >
          &ldquo;{activeVoice.quote}&rdquo;
        </p>

        <div className="flex items-center justify-between border-t border-border pt-2">
          <span className="font-mono text-[9px] text-muted-foreground">
            {activeVoice.meta}
          </span>

          {/* Voice cadence signature bars (smooth transform on tone change, no loop) */}
          <div className="flex h-3.5 items-end gap-0.5">
            {activeVoice.bars.map((height, idx) => (
              <span
                key={idx}
                style={{ transform: `scaleY(${height})` }}
                className="h-full w-1 origin-bottom rounded-full bg-primary/80 transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
