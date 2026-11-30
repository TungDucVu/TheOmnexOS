"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { resolveRelativeDeadline } from "@/lib/date-resolver";
import { cn } from "@/lib/utils";

export interface TodoCalendarEntry {
  id: string;
  title: string;
  due: string;
  normalizedDueIso?: string | null;
  exactTime: string;
  endCol: number;
  done: boolean;
}

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const MONTH_ABBR_MAP: Record<string, number> = {
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  aug: 7,
  sep: 8,
  oct: 9,
  nov: 10,
  dec: 11,
};

/**
 * Resolves a To-do item's deadline to a { year, month (0-11), day (1-31) } date
 * in the user's local timezone. Returns null if the task has no resolvable deadline date.
 */
function resolveTaskDeadlineDate(
  entry: TodoCalendarEntry,
  referenceTimeIso: string,
  timezone: string
): { year: number; month: number; day: number } | null {
  // 1. Prefer server-resolved normalizedDueIso (YYYY-MM-DD or YYYY-MM-DDTHH:mm)
  if (entry.normalizedDueIso) {
    const iso = entry.normalizedDueIso.match(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/);
    if (iso) {
      return {
        year: Number(iso[1]),
        month: Math.max(0, Math.min(11, Number(iso[2]) - 1)),
        day: Number(iso[3]),
      };
    }
  }

  // 2. Resolve due or exactTime deterministically against user's local date & timezone
  const resolved =
    resolveRelativeDeadline(entry.due, referenceTimeIso, timezone) ??
    resolveRelativeDeadline(entry.exactTime, referenceTimeIso, timezone);
  if (resolved) {
    return {
      year: resolved.year,
      month: resolved.month,
      day: resolved.day,
    };
  }

  // 3. Fallback for named month + day if formatted unusually
  const raw = `${entry.due} ${entry.exactTime}`.trim();
  const named = raw.match(
    /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})\b/i
  );
  if (named) {
    const mIdx = MONTH_ABBR_MAP[named[1].toLowerCase().slice(0, 3)];
    if (mIdx !== undefined) {
      return {
        year: new Date(referenceTimeIso).getFullYear(),
        month: mIdx,
        day: Number(named[2]),
      };
    }
  }

  return null;
}

interface TodoMonthCalendarProps {
  entries: TodoCalendarEntry[];
  activeTodoId?: string;
  onSelectTodo: (id: string) => void;
}

export function TodoMonthCalendar({
  entries,
  activeTodoId,
  onSelectTodo,
}: TodoMonthCalendarProps) {
  const today = useMemo(() => {
    const now = new Date();
    return {
      year: now.getFullYear(),
      month: now.getMonth(),
      day: now.getDate(),
    };
  }, []);

  // Default to the user's current local year & month
  const [viewYear, setViewYear] = useState(today.year);
  const [viewMonth, setViewMonth] = useState(today.month);
  const [pickerOpen, setPickerOpen] = useState(false);
  const pickerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!pickerOpen) return;
    function onPointerDown(e: MouseEvent) {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setPickerOpen(false);
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setPickerOpen(false);
    }
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [pickerOpen]);

  function handlePrevMonth() {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function handleNextMonth() {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  const { cells, entriesByDay, monthEventCount } = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
    // Convert JS Sunday=0..Saturday=6 into Monday=0..Sunday=6
    const offset = (firstDayOfMonth.getDay() + 6) % 7;
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const gridCells: (number | null)[] = [
      ...Array.from({ length: offset }, () => null),
      ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
    ];
    while (gridCells.length % 7 !== 0) gridCells.push(null);

    const byDay = new Map<number, TodoCalendarEntry[]>();
    let count = 0;
    const nowIso = new Date().toISOString();
    const clientTz =
      typeof Intl !== "undefined"
        ? Intl.DateTimeFormat().resolvedOptions().timeZone
        : "UTC";

    for (const entry of entries) {
      const resolved = resolveTaskDeadlineDate(entry, nowIso, clientTz);
      if (!resolved) continue;
      if (resolved.year === viewYear && resolved.month === viewMonth) {
        const list = byDay.get(resolved.day) ?? [];
        list.push(entry);
        byDay.set(resolved.day, list);
        count += 1;
      }
    }

    return { cells: gridCells, entriesByDay: byDay, monthEventCount: count };
  }, [entries, viewYear, viewMonth]);

  return (
    <div className="relative flex h-full min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-border bg-[#090a0d]">
      {/* Month switcher header */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border bg-card/30 px-3.5 py-2.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Previous month"
            onClick={handlePrevMonth}
            className="inline-flex size-6 cursor-pointer items-center justify-center rounded border border-border/70 text-muted-foreground transition-colors duration-150 hover:border-white/20 hover:text-foreground"
          >
            <ChevronLeft className="size-3.5" strokeWidth={1.7} />
          </button>
          <button
            type="button"
            aria-label="Next month"
            onClick={handleNextMonth}
            className="inline-flex size-6 cursor-pointer items-center justify-center rounded border border-border/70 text-muted-foreground transition-colors duration-150 hover:border-white/20 hover:text-foreground"
          >
            <ChevronRight className="size-3.5" strokeWidth={1.7} />
          </button>
          <div ref={pickerRef} className="relative">
            <button
              type="button"
              aria-expanded={pickerOpen}
              onClick={() => setPickerOpen((prev) => !prev)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-white/[0.06]"
            >
              <span>
                {MONTH_NAMES[viewMonth]} {viewYear}
              </span>
              <ChevronDown
                className={cn(
                  "size-3 text-muted-foreground transition-transform duration-150",
                  pickerOpen && "rotate-180 text-primary"
                )}
                strokeWidth={1.8}
              />
            </button>

            {/* Floating Month & Year Dropdown */}
            <div
              aria-hidden={!pickerOpen}
              className={cn(
                "absolute top-full left-0 z-30 mt-1.5 w-[236px] rounded-lg border border-border bg-[#0d0e13] p-3 shadow-[0_14px_36px_rgba(0,0,0,0.68)] transition-opacity duration-150 ease-out",
                pickerOpen
                  ? "opacity-100"
                  : "pointer-events-none opacity-0"
              )}
            >
              <div className="mb-2.5 flex items-center justify-between">
                <button
                  type="button"
                  aria-label="Previous year"
                  onClick={() => setViewYear((y) => y - 1)}
                  className="inline-flex size-6 cursor-pointer items-center justify-center rounded border border-border/70 text-muted-foreground transition-colors hover:border-white/20 hover:text-foreground"
                >
                  <ChevronLeft className="size-3.5" strokeWidth={1.7} />
                </button>
                <span className="font-mono text-xs font-medium tabular-nums text-foreground">
                  {viewYear}
                </span>
                <button
                  type="button"
                  aria-label="Next year"
                  onClick={() => setViewYear((y) => y + 1)}
                  className="inline-flex size-6 cursor-pointer items-center justify-center rounded border border-border/70 text-muted-foreground transition-colors hover:border-white/20 hover:text-foreground"
                >
                  <ChevronRight className="size-3.5" strokeWidth={1.7} />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {MONTH_NAMES.map((name, idx) => {
                  const isSelected = idx === viewMonth;
                  return (
                    <button
                      key={name}
                      type="button"
                      onClick={() => {
                        setViewMonth(idx);
                        setPickerOpen(false);
                      }}
                      className={cn(
                        "cursor-pointer rounded-md border px-2 py-1.5 font-mono text-[11px] transition-colors duration-150",
                        isSelected
                          ? "border-primary/55 bg-primary/15 font-medium text-foreground"
                          : "border-border/70 bg-white/[0.02] text-muted-foreground hover:border-white/20 hover:text-foreground"
                      )}
                    >
                      {name.slice(0, 3)}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] tabular-nums text-muted-foreground">
            {monthEventCount} {monthEventCount === 1 ? "deadline" : "deadlines"}
          </span>
          {viewYear !== today.year || viewMonth !== today.month ? (
            <button
              type="button"
              onClick={() => {
                setViewYear(today.year);
                setViewMonth(today.month);
                setPickerOpen(false);
              }}
              className="cursor-pointer rounded border border-border px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground transition-colors hover:border-white/20 hover:text-foreground"
            >
              Today
            </button>
          ) : null}
        </div>
      </div>

      {/* Weekday headers */}
      <div className="grid shrink-0 grid-cols-7 border-b border-border bg-white/[0.015]">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="border-r border-border/70 px-2 py-1.5 text-center font-mono text-[10px] text-muted-foreground last:border-r-0"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Full-pane month grid */}
      <div className="no-scrollbar grid min-h-0 flex-1 auto-rows-fr grid-cols-7 overflow-y-auto">
        {cells.map((dayNum, idx) => {
          const dayItems = dayNum !== null ? (entriesByDay.get(dayNum) ?? []) : [];
          const isToday =
            viewYear === today.year &&
            viewMonth === today.month &&
            dayNum === today.day;

          return (
            <div
              key={idx}
              className={cn(
                "flex min-h-[82px] flex-col gap-1 border-r border-b border-border/60 p-1.5 last:border-r-0",
                dayNum === null && "bg-white/[0.01]",
                isToday && "bg-primary/[0.045]"
              )}
            >
              {dayNum !== null ? (
                <>
                  <span
                    className={cn(
                      "w-fit font-mono text-[10px] tabular-nums",
                      isToday
                        ? "rounded bg-primary/20 px-1 py-0.5 font-medium text-primary"
                        : "text-muted-foreground"
                    )}
                  >
                    {dayNum}
                  </span>

                  <div className="flex flex-col gap-1">
                    {dayItems.slice(0, 3).map((item) => {
                      const isSelected = item.id === activeTodoId;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onSelectTodo(item.id)}
                          title={`${item.title} (${item.due})`}
                          className={cn(
                            "cursor-pointer truncate rounded border px-1.5 py-0.5 text-left text-[10px] transition-colors duration-150",
                            item.done && "line-through opacity-55",
                            isSelected
                              ? "border-primary/65 bg-primary/20 text-foreground"
                              : "border-primary/25 bg-primary/10 text-foreground/90 hover:border-primary/50 hover:bg-primary/15"
                          )}
                        >
                          {item.title}
                        </button>
                      );
                    })}
                    {dayItems.length > 3 ? (
                      <span className="font-mono text-[9px] text-muted-foreground">
                        +{dayItems.length - 3} more
                      </span>
                    ) : null}
                  </div>
                </>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
