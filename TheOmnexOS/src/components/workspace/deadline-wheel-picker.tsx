"use client";

import { useEffect, useRef } from "react";
import { resolveRelativeDeadline } from "@/lib/date-resolver";
import { cn } from "@/lib/utils";

export interface DeadlineWheelValue {
  hour: number; // 0..23
  day: number; // 1..31
  month: number; // 0..11
  year: number; // 2025..2030
}

const ITEM_HEIGHT = 28;

const HOURS = Array.from({ length: 24 }, (_, h) => ({
  value: h,
  label: `${String(h).padStart(2, "0")}:00`,
}));

const MONTHS = [
  { value: 0, label: "Jan" },
  { value: 1, label: "Feb" },
  { value: 2, label: "Mar" },
  { value: 3, label: "Apr" },
  { value: 4, label: "May" },
  { value: 5, label: "Jun" },
  { value: 6, label: "Jul" },
  { value: 7, label: "Aug" },
  { value: 8, label: "Sep" },
  { value: 9, label: "Oct" },
  { value: 10, label: "Nov" },
  { value: 11, label: "Dec" },
] as const;

const YEARS = [2025, 2026, 2027, 2028, 2029, 2030].map((y) => ({
  value: y,
  label: String(y),
}));

const MONTH_ABBR_INDEX: Record<string, number> = {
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

export function daysInMonthCount(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

export function formatDeadlineWheelValue(v: DeadlineWheelValue): string {
  const mLabel = MONTHS[v.month]?.label ?? "Oct";
  const hLabel = `${String(v.hour).padStart(2, "0")}:00`;
  return `${mLabel} ${v.day}, ${v.year} · ${hLabel}`;
}

export function parseInitialDeadlineWheel(
  raw: string | null | undefined
): DeadlineWheelValue {
  const now = new Date();
  const fallback: DeadlineWheelValue = {
    hour: 15,
    day: now.getDate(),
    month: now.getMonth(),
    year: Math.max(2025, Math.min(2030, now.getFullYear())),
  };
  if (!raw || !raw.trim()) return fallback;

  let hour = fallback.hour;
  let day = fallback.day;
  let month = fallback.month;
  let year = fallback.year;

  // Time-of-day default hour hints
  if (/\bmorning\b/i.test(raw)) hour = 9;
  else if (/\bnoon\b/i.test(raw)) hour = 12;
  else if (/\bafternoon\b/i.test(raw)) hour = 15;
  else if (/\beod|end\s+of\s+day\b/i.test(raw)) hour = 17;
  else if (/\bevening\b/i.test(raw)) hour = 18;

  // Parse explicit clock time (e.g. "15:00", "3:00 PM", "11 AM")
  const colonMatch = raw.match(/\b(\d{1,2}):\d{2}\s*(am|pm)?\b/i);
  const meridiemMatch = raw.match(/\b(\d{1,2})\s*(am|pm)\b/i);
  const timeMatch = colonMatch ?? meridiemMatch;
  if (timeMatch) {
    let h = Number(timeMatch[1]);
    const meridiem = timeMatch[2]?.toLowerCase();
    if (meridiem === "pm" && h < 12) h += 12;
    if (meridiem === "am" && h === 12) h = 0;
    hour = Math.max(0, Math.min(23, h));
  }

  // First try timezone-aware deterministic resolution ("tomorrow", "next Monday", "December 3", ISO dates, etc.)
  const clientTz =
    typeof Intl !== "undefined"
      ? Intl.DateTimeFormat().resolvedOptions().timeZone
      : "UTC";
  const resolved = resolveRelativeDeadline(raw, now.toISOString(), clientTz);
  if (resolved) {
    year = Math.max(2025, Math.min(2030, resolved.year));
    month = resolved.month;
    day = resolved.day;
    const maxDay = daysInMonthCount(year, month);
    return { hour, day: Math.max(1, Math.min(maxDay, day)), month, year };
  }

  // Parse year if present
  const yearMatch = raw.match(/\b(202[5-9]|2030)\b/);
  if (yearMatch) {
    year = Number(yearMatch[1]);
  }

  // Parse named month + day (e.g. "Oct 27", "Nov 3")
  const named = raw.match(
    /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})\b/i
  );
  if (named) {
    const mIdx = MONTH_ABBR_INDEX[named[1].toLowerCase().slice(0, 3)];
    if (mIdx !== undefined) month = mIdx;
    day = Number(named[2]);
  } else {
    // Parse weekday + day number (e.g. "Mon 27")
    const weekdayDay = raw.match(
      /\b(mon|tue|wed|thu|fri|sat|sun)[a-z]*\.?\s+(\d{1,2})\b/i
    );
    if (weekdayDay) {
      day = Number(weekdayDay[2]);
    }
  }

  const maxDay = daysInMonthCount(year, month);
  day = Math.max(1, Math.min(maxDay, day));

  return { hour, day, month, year };
}

function WheelColumn({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { value: number; label: string }[];
  value: number;
  onChange: (next: number) => void;
}) {
  const listRef = useRef<HTMLDivElement | null>(null);
  const scrollTimerRef = useRef<number | null>(null);
  const isProgrammaticRef = useRef(false);

  const activeIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value)
  );

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const targetTop = activeIndex * ITEM_HEIGHT;
    if (Math.abs(el.scrollTop - targetTop) > 2) {
      isProgrammaticRef.current = true;
      el.scrollTo({ top: targetTop, behavior: "auto" });
      window.setTimeout(() => {
        isProgrammaticRef.current = false;
      }, 60);
    }
  }, [activeIndex, options.length]);

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
      }
    };
  }, []);

  function handleScroll() {
    if (isProgrammaticRef.current) return;
    if (scrollTimerRef.current !== null) {
      window.clearTimeout(scrollTimerRef.current);
    }
    scrollTimerRef.current = window.setTimeout(() => {
      const el = listRef.current;
      if (!el) return;
      const idx = Math.max(
        0,
        Math.min(options.length - 1, Math.round(el.scrollTop / ITEM_HEIGHT))
      );
      const nextVal = options[idx]?.value;
      if (nextVal !== undefined && nextVal !== value) {
        onChange(nextVal);
      }
    }, 65);
  }

  function handleSelectIndex(idx: number) {
    const el = listRef.current;
    const nextVal = options[idx]?.value;
    if (nextVal !== undefined) onChange(nextVal);
    if (el) {
      el.scrollTo({ top: idx * ITEM_HEIGHT, behavior: "smooth" });
    }
  }

  return (
    <div className="flex flex-col items-center gap-1">
      <span className="font-mono text-[9px] text-muted-foreground/80">
        {label}
      </span>
      <div className="relative h-[112px] w-full overflow-hidden rounded-md border border-border/80 bg-[#0b0c0f]">
        {/* Center selection highlight band */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 z-10 h-[28px] -translate-y-1/2 border-y border-primary/35 bg-primary/[0.09]"
        />
        {/* Top & bottom depth fades */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-7 bg-gradient-to-b from-[#0b0c0f] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-7 bg-gradient-to-t from-[#0b0c0f] to-transparent"
        />

        <div
          ref={listRef}
          onScroll={handleScroll}
          className="no-scrollbar h-full snap-y snap-mandatory overflow-y-auto py-[42px]"
        >
          {options.map((opt, idx) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleSelectIndex(idx)}
                className={cn(
                  "flex h-[28px] w-full snap-center cursor-pointer items-center justify-center font-mono text-[11px] tabular-nums transition-colors duration-150",
                  isSelected
                    ? "font-medium text-foreground"
                    : "text-muted-foreground/60 hover:text-foreground/85"
                )}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function DeadlineWheelPicker({
  value,
  onChange,
}: {
  value: DeadlineWheelValue;
  onChange: (next: DeadlineWheelValue) => void;
}) {
  const maxDay = daysInMonthCount(value.year, value.month);
  const clampedDay = Math.min(value.day, maxDay);

  const dayOptions = Array.from({ length: maxDay }, (_, i) => ({
    value: i + 1,
    label: String(i + 1).padStart(2, "0"),
  }));

  function update(patch: Partial<DeadlineWheelValue>) {
    const nextYear = patch.year ?? value.year;
    const nextMonth = patch.month ?? value.month;
    const nextMaxDay = daysInMonthCount(nextYear, nextMonth);
    const nextDay = Math.min(patch.day ?? clampedDay, nextMaxDay);
    onChange({
      hour: patch.hour ?? value.hour,
      day: nextDay,
      month: nextMonth,
      year: nextYear,
    });
  }

  return (
    <div className="grid grid-cols-4 gap-1.5">
      <WheelColumn
        label="Hour"
        options={HOURS}
        value={value.hour}
        onChange={(hour) => update({ hour })}
      />
      <WheelColumn
        label="Day"
        options={dayOptions}
        value={clampedDay}
        onChange={(day) => update({ day })}
      />
      <WheelColumn
        label="Month"
        options={MONTHS}
        value={value.month}
        onChange={(month) => update({ month })}
      />
      <WheelColumn
        label="Year"
        options={YEARS}
        value={value.year}
        onChange={(year) => update({ year })}
      />
    </div>
  );
}
