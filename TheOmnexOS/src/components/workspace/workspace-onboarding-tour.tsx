"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  sectionToView,
  type OmnexAppView,
  type WorkspaceRouteSection,
} from "@/lib/workspace-routing";

export type TourTargetId =
  | "vault-add-doc"
  | "vault-rules"
  | "ghost-tasks"
  | "todo-workspace"
  | "draft-composer";

export interface WorkspaceTourStep {
  id: TourTargetId;
  target: TourTargetId;
  section: WorkspaceRouteSection;
  title: string;
  description: string;
}

export const WORKSPACE_TOUR_STEPS: readonly WorkspaceTourStep[] = [
  {
    id: "vault-add-doc",
    target: "vault-add-doc",
    section: "brain_vault",
    title: "Add documents to Brain Vault",
    description:
      "Upload SOPs and reference docs (PDF, DOCX, MD, URL, or pasted text) into this workspace's isolated knowledge base.",
  },
  {
    id: "vault-rules",
    target: "vault-rules",
    section: "brain_vault",
    title: "Analyze SOPs & approve rules",
    description:
      "Run Analyze SOPs to extract draft rules (pending approval by default) and flag policy conflicts before activation.",
  },
  {
    id: "ghost-tasks",
    target: "ghost-tasks",
    section: "incoming_threads",
    title: "Scan Ghost Tasks",
    description:
      "Capture emails or notes (+ Add context) to surface hidden tasks with verbatim quotes and SOP-routed owners.",
  },
  {
    id: "todo-workspace",
    target: "todo-workspace",
    section: "to_do",
    title: "Promote to To-do",
    description:
      "Accept Ghost Tasks into your To-do list and calendar while keeping source provenance and deadlines intact.",
  },
  {
    id: "draft-composer",
    target: "draft-composer",
    section: "incoming_threads",
    title: "Generate grounded drafts",
    description:
      "Compose voice-matched replies that follow every active Brain Vault rule right inside Draft Composer.",
  },
] as const;

export const TOUR_DONE_STORAGE_PREFIX = "omnex_tour_done:";
export const TOUR_ACTIVE_SESSION_PREFIX = "omnex_tour_active:";

export function isWorkspaceTourDone(workspaceId: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    return (
      window.localStorage.getItem(`${TOUR_DONE_STORAGE_PREFIX}${workspaceId}`) ===
      "1"
    );
  } catch {
    return false;
  }
}

export function markWorkspaceTourDone(workspaceId: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      `${TOUR_DONE_STORAGE_PREFIX}${workspaceId}`,
      "1"
    );
    window.sessionStorage.removeItem(
      `${TOUR_ACTIVE_SESSION_PREFIX}${workspaceId}`
    );
  } catch {
    // Ignore storage errors (private mode / quota)
  }
}

export function getActiveTourStepSession(workspaceId: string): number | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(
      `${TOUR_ACTIVE_SESSION_PREFIX}${workspaceId}`
    );
    if (raw === null) return null;
    const parsed = Number.parseInt(raw, 10);
    if (
      !Number.isFinite(parsed) ||
      parsed < 0 ||
      parsed >= WORKSPACE_TOUR_STEPS.length
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function setActiveTourStepSession(
  workspaceId: string,
  stepIndex: number | null
): void {
  if (typeof window === "undefined") return;
  try {
    if (stepIndex === null) {
      window.sessionStorage.removeItem(
        `${TOUR_ACTIVE_SESSION_PREFIX}${workspaceId}`
      );
    } else {
      window.sessionStorage.setItem(
        `${TOUR_ACTIVE_SESSION_PREFIX}${workspaceId}`,
        String(stepIndex)
      );
    }
  } catch {
    // Ignore storage errors
  }
}

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface CoachmarkPosition {
  top: number;
  left: number;
  centered: boolean;
}

interface TourLayoutState {
  spotlight: SpotlightRect | null;
  coachmark: CoachmarkPosition;
  visible: boolean;
  glide: boolean;
}

const TARGET_WAIT_TIMEOUT_MS = 2_000;
const SPOTLIGHT_PADDING = 6;
const CARD_WIDTH = 344;
const CARD_ESTIMATED_HEIGHT = 192;
const VIEWPORT_MARGIN = 16;

function findVisibleTargetElement(targetId: TourTargetId): HTMLElement | null {
  if (typeof document === "undefined") return null;
  const nodes = document.querySelectorAll<HTMLElement>(
    `[data-tour-target="${targetId}"]`
  );
  for (const el of nodes) {
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return el;
    }
  }
  return null;
}

function measureSpotlight(el: HTMLElement): SpotlightRect {
  const r = el.getBoundingClientRect();
  return {
    top: Math.max(4, r.top - SPOTLIGHT_PADDING),
    left: Math.max(4, r.left - SPOTLIGHT_PADDING),
    width: Math.min(window.innerWidth - 8, r.width + SPOTLIGHT_PADDING * 2),
    height: Math.min(window.innerHeight - 8, r.height + SPOTLIGHT_PADDING * 2),
  };
}

function computeCoachmarkPosition(
  rect: SpotlightRect | null
): CoachmarkPosition {
  if (typeof window === "undefined" || !rect) {
    return { top: 0, left: 0, centered: true };
  }

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const cardW = Math.min(CARD_WIDTH, vw - VIEWPORT_MARGIN * 2);
  const gap = 14;

  const clampLeft = (x: number) =>
    Math.max(VIEWPORT_MARGIN, Math.min(vw - cardW - VIEWPORT_MARGIN, x));
  const clampTop = (y: number) =>
    Math.max(
      VIEWPORT_MARGIN,
      Math.min(vh - CARD_ESTIMATED_HEIGHT - VIEWPORT_MARGIN, y)
    );

  // 1. Prefer left of target (ideal for right-side panes: vault-rules, ghost-tasks, draft-composer)
  if (rect.left - gap - cardW >= VIEWPORT_MARGIN) {
    return {
      top: clampTop(rect.top),
      left: rect.left - gap - cardW,
      centered: false,
    };
  }

  // 2. Prefer right of target (ideal for left-side panes: todo-workspace)
  if (rect.left + rect.width + gap + cardW + VIEWPORT_MARGIN <= vw) {
    return {
      top: clampTop(rect.top),
      left: rect.left + rect.width + gap,
      centered: false,
    };
  }

  // 3. Prefer below target (ideal for top toolbar buttons: vault-add-doc)
  if (
    rect.top + rect.height + gap + CARD_ESTIMATED_HEIGHT + VIEWPORT_MARGIN <=
    vh
  ) {
    return {
      top: rect.top + rect.height + gap,
      left: clampLeft(rect.left + rect.width / 2 - cardW / 2),
      centered: false,
    };
  }

  // 4. Prefer above target (ideal for bottom-docked draft-composer on narrow screens)
  if (rect.top - gap - CARD_ESTIMATED_HEIGHT >= VIEWPORT_MARGIN) {
    return {
      top: rect.top - gap - CARD_ESTIMATED_HEIGHT,
      left: clampLeft(rect.left + rect.width / 2 - cardW / 2),
      centered: false,
    };
  }

  // 5. Fallback: centered floating card
  return { top: 0, left: 0, centered: true };
}

interface WorkspaceOnboardingTourProps {
  open: boolean;
  stepIndex: number;
  currentView: OmnexAppView;
  onStepChange: (nextStep: number) => void;
  onComplete: () => void;
  onSkip: () => void;
}

export function WorkspaceOnboardingTour({
  open,
  stepIndex,
  currentView,
  onStepChange,
  onComplete,
  onSkip,
}: WorkspaceOnboardingTourProps) {
  const safeIndex = Math.max(
    0,
    Math.min(WORKSPACE_TOUR_STEPS.length - 1, stepIndex)
  );
  const currentStep = WORKSPACE_TOUR_STEPS[safeIndex]!;
  const expectedView = sectionToView(currentStep.section);
  const isViewAligned = currentView === expectedView;
  const isFirst = safeIndex === 0;
  const isLast = safeIndex === WORKSPACE_TOUR_STEPS.length - 1;

  const [layout, setLayout] = useState<TourLayoutState>({
    spotlight: null,
    coachmark: { top: 0, left: 0, centered: true },
    visible: false,
    glide: false,
  });

  const activeTargetRef = useRef<HTMLElement | null>(null);
  const prevViewRef = useRef<OmnexAppView | null>(null);
  const rafIdRef = useRef<number | null>(null);

  // Track & wait for target mount with zero center-flash across tab switches
  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    let resizeObserver: ResizeObserver | null = null;
    let mutationObserver: MutationObserver | null = null;
    let waitTimeoutId: number | null = null;
    let frame1Id: number | null = null;
    let frame2Id: number | null = null;

    // While Next.js is still navigating to the target tab, softly fade out card & ring (no center jump!)
    if (!isViewAligned) {
      frame1Id = window.requestAnimationFrame(() => {
        if (cancelled) return;
        setLayout((prev) => ({
          ...prev,
          visible: false,
          glide: false,
        }));
      });
      return () => {
        cancelled = true;
        if (frame1Id !== null) window.cancelAnimationFrame(frame1Id);
      };
    }

    const sameTabTransition = prevViewRef.current === currentView;
    prevViewRef.current = currentView;

    const syncRect = (allowGlide: boolean) => {
      if (cancelled) return;
      if (rafIdRef.current !== null) return;
      rafIdRef.current = window.requestAnimationFrame(() => {
        rafIdRef.current = null;
        if (cancelled) return;
        const el =
          activeTargetRef.current && activeTargetRef.current.isConnected
            ? activeTargetRef.current
            : findVisibleTargetElement(currentStep.target);
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        activeTargetRef.current = el;
        const measured = measureSpotlight(el);
        setLayout({
          spotlight: measured,
          coachmark: computeCoachmarkPosition(measured),
          visible: true,
          glide: allowGlide,
        });
      });
    };

    const attachTrackers = (el: HTMLElement, allowGlide: boolean) => {
      activeTargetRef.current = el;
      if (typeof ResizeObserver !== "undefined") {
        resizeObserver = new ResizeObserver(() => syncRect(false));
        resizeObserver.observe(el);
        resizeObserver.observe(document.documentElement);
      }

      if (allowGlide) {
        // Same-tab step change: smoothly glide from previous rect to new rect
        syncRect(true);
      } else {
        // Cross-tab step change: wait 1 extra frame for pane layout to settle, snap without glide, then fade in
        frame2Id = window.requestAnimationFrame(() => {
          if (cancelled) return;
          syncRect(false);
        });
      }
    };

    const tryAcquire = (allowGlide: boolean): boolean => {
      if (cancelled) return true;
      const found = findVisibleTargetElement(currentStep.target);
      if (found) {
        if (mutationObserver) {
          mutationObserver.disconnect();
          mutationObserver = null;
        }
        if (waitTimeoutId !== null) {
          window.clearTimeout(waitTimeoutId);
          waitTimeoutId = null;
        }
        attachTrackers(found, allowGlide);
        return true;
      }
      return false;
    };

    frame1Id = window.requestAnimationFrame(() => {
      if (cancelled) return;
      activeTargetRef.current = null;

      if (!tryAcquire(sameTabTransition)) {
        // Target not mounted yet — hide smoothly without flashing to center
        setLayout((prev) => ({
          ...prev,
          visible: false,
          glide: false,
        }));

        mutationObserver = new MutationObserver(() => {
          tryAcquire(false);
        });
        mutationObserver.observe(document.body, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ["class", "style", "data-tour-target"],
        });

        waitTimeoutId = window.setTimeout(() => {
          if (cancelled) return;
          if (mutationObserver) {
            mutationObserver.disconnect();
            mutationObserver = null;
          }
          // Only reveal centered fallback if target genuinely stays hidden after 2,000ms
          if (!tryAcquire(false)) {
            setLayout({
              spotlight: null,
              coachmark: { top: 0, left: 0, centered: true },
              visible: true,
              glide: false,
            });
          }
        }, TARGET_WAIT_TIMEOUT_MS);
      }
    });

    const handleViewportSync = () => syncRect(false);
    window.addEventListener("resize", handleViewportSync, { passive: true });
    window.addEventListener("scroll", handleViewportSync, {
      passive: true,
      capture: true,
    });

    return () => {
      cancelled = true;
      if (frame1Id !== null) window.cancelAnimationFrame(frame1Id);
      if (frame2Id !== null) window.cancelAnimationFrame(frame2Id);
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      if (waitTimeoutId !== null) window.clearTimeout(waitTimeoutId);
      if (mutationObserver) mutationObserver.disconnect();
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener("resize", handleViewportSync);
      window.removeEventListener("scroll", handleViewportSync, true);
    };
  }, [open, currentStep.target, currentView, isViewAligned]);

  // Keyboard shortcuts: ArrowRight (next / done), ArrowLeft (back), Escape (skip)
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if (isTyping) return;

      if (event.key === "Escape") {
        event.preventDefault();
        onSkip();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        if (isLast) {
          onComplete();
        } else {
          onStepChange(safeIndex + 1);
        }
      } else if (event.key === "ArrowLeft" && !isFirst) {
        event.preventDefault();
        onStepChange(safeIndex - 1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, isFirst, isLast, safeIndex, onStepChange, onComplete, onSkip]);

  if (!open) return null;

  const { spotlight, coachmark, visible, glide } = layout;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[70]"
      aria-live="polite"
    >
      {/* Backdrop + Spotlight Cutout */}
      {spotlight && visible ? (
        <div
          aria-hidden="true"
          className={
            glide
              ? "pointer-events-none fixed rounded-xl border-2 border-[#7c6bf0] opacity-100 transition-[top,left,width,height,opacity] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)]"
              : "pointer-events-none fixed rounded-xl border-2 border-[#7c6bf0] opacity-100 transition-opacity duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]"
          }
          style={{
            top: spotlight.top,
            left: spotlight.left,
            width: spotlight.width,
            height: spotlight.height,
            boxShadow:
              "0 0 0 9999px rgba(6, 7, 11, 0.72), 0 0 0 4px rgba(124, 107, 240, 0.22)",
          }}
        />
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 bg-[#06070b]/70 transition-opacity duration-150"
        />
      )}

      {/* Floating Coachmark Card */}
      <div
        role="dialog"
        aria-modal="false"
        aria-label={`Workspace tour step ${safeIndex + 1} of ${WORKSPACE_TOUR_STEPS.length}: ${currentStep.title}`}
        style={
          coachmark.centered
            ? undefined
            : {
                top: coachmark.top,
                left: coachmark.left,
                width: `min(${CARD_WIDTH}px, calc(100vw - 32px))`,
              }
        }
        className={[
          "pointer-events-auto fixed rounded-xl border border-[#7c6bf0]/70 bg-[#131318] p-4 shadow-[0_20px_60px_rgba(0,0,0,0.65)]",
          coachmark.centered
            ? "top-1/2 left-1/2 w-[min(360px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2"
            : "",
          glide
            ? "transition-[top,left,opacity,transform] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)]"
            : "transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
          visible
            ? "scale-100 opacity-100"
            : "pointer-events-none scale-[0.985] opacity-0",
        ].join(" ")}
      >
        {/* Top Row: Step Counter + Skip */}
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md border border-[#7c6bf0]/35 bg-[#7c6bf0]/12 px-2 py-0.5 font-mono text-[10px] font-medium text-[#b5a9ff]">
            <Sparkles className="size-3" strokeWidth={1.75} />
            <span>
              Step {safeIndex + 1} / {WORKSPACE_TOUR_STEPS.length}
            </span>
          </span>
          <button
            type="button"
            onClick={onSkip}
            aria-label="Skip workspace tour"
            className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-foreground"
          >
            <X className="size-3.5" strokeWidth={1.75} />
          </button>
        </div>

        {/* Title & Concise Description */}
        <div className="flex flex-col gap-1">
          <h3 className="text-sm font-semibold tracking-tight text-foreground">
            {currentStep.title}
          </h3>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {currentStep.description}
          </p>
        </div>

        {/* Progress Dots + Controls */}
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/[0.07] pt-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {WORKSPACE_TOUR_STEPS.map((step, idx) => (
              <span
                key={step.id}
                className={
                  idx === safeIndex
                    ? "h-1.5 w-4 rounded-full bg-[#7c6bf0] transition-all duration-200"
                    : idx < safeIndex
                      ? "size-1.5 rounded-full bg-[#7c6bf0]/50"
                      : "size-1.5 rounded-full bg-white/15"
                }
              />
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onSkip}
              className="cursor-pointer rounded-md px-2 py-1 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
            >
              Skip
            </button>
            {!isFirst ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onStepChange(safeIndex - 1)}
                className="h-7 gap-1 px-2 text-xs"
              >
                <ArrowLeft className="size-3" strokeWidth={1.75} />
                <span>Back</span>
              </Button>
            ) : null}
            <Button
              type="button"
              size="sm"
              onClick={() => {
                if (isLast) {
                  onComplete();
                } else {
                  onStepChange(safeIndex + 1);
                }
              }}
              className="h-7 gap-1 bg-[#7c6bf0] px-2.5 text-xs font-medium text-white hover:bg-[#6e5ce6]"
            >
              {isLast ? (
                <>
                  <Check className="size-3" strokeWidth={2} />
                  <span>Done</span>
                </>
              ) : (
                <>
                  <span>Next</span>
                  <ArrowRight className="size-3" strokeWidth={1.75} />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
