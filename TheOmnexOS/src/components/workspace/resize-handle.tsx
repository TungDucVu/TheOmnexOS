"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface ResizeHandleProps {
  /** Label for screen readers, e.g. "Resize sidebar" */
  label: string;
  /** Called with incremental deltaX (in CSS px) on every pointer move (1:1 direct manipulation) */
  onResizeDelta: (deltaPx: number) => void;
  /** Called on double-click or Home/Enter key to restore default size */
  onReset: () => void;
  /** Optional className for positioning (e.g. absolute left-[var(--rail-w)]) */
  className?: string;
  /** Current value for aria-valuenow */
  valueNow?: number;
  valueMin?: number;
  valueMax?: number;
}

/**
 * Tactile vertical resize handle for desktop split panes.
 * - 1-to-1 direct manipulation via Pointer Events + setPointerCapture
 * - 10px invisible hit target centered over the 1px panel divider
 * - Double-click or ArrowLeft/ArrowRight/Home keyboard support
 */
export function ResizeHandle({
  label,
  onResizeDelta,
  onReset,
  className,
  valueNow,
  valueMin,
  valueMax,
}: ResizeHandleProps) {
  const [dragging, setDragging] = useState(false);
  const lastXRef = useRef<number | null>(null);

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    lastXRef.current = e.clientX;
    setDragging(true);
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (lastXRef.current === null) return;
    const dx = e.clientX - lastXRef.current;
    if (dx === 0) return;
    lastXRef.current = e.clientX;
    onResizeDelta(dx);
  }

  function endDrag(e: React.PointerEvent<HTMLDivElement>) {
    if (lastXRef.current === null) return;
    lastXRef.current = null;
    setDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      onResizeDelta(-16);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      onResizeDelta(16);
    } else if (e.key === "Home" || e.key === "Enter") {
      e.preventDefault();
      onReset();
    }
  }

  return (
    <div
      role="separator"
      tabIndex={0}
      aria-label={label}
      aria-orientation="vertical"
      aria-valuenow={valueNow}
      aria-valuemin={valueMin}
      aria-valuemax={valueMax}
      title="Drag to resize · Double-click to reset"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onDoubleClick={onReset}
      onKeyDown={handleKeyDown}
      className={cn(
        "group absolute inset-y-0 z-20 hidden w-2.5 -translate-x-1/2 cursor-col-resize items-center justify-center focus-visible:outline-none lg:flex",
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "h-full w-px transition-[background-color,width] duration-150",
          dragging
            ? "w-[2px] bg-primary"
            : "bg-transparent group-hover:w-[2px] group-hover:bg-primary/65 group-focus-visible:w-[2px] group-focus-visible:bg-primary"
        )}
      />
    </div>
  );
}
