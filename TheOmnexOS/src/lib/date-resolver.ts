export interface ResolvedDeadline {
  /** ISO calendar date (YYYY-MM-DD) or YYYY-MM-DDTHH:mm when clock time is known */
  normalizedIso: string;
  /** Human-readable label with resolved calendar date, e.g. "Tue, Dec 1 · Afternoon" */
  displayLabel: string;
  year: number;
  month: number; // 0-11
  day: number; // 1-31
  hasExplicitTime: boolean;
}

const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const WEEKDAY_SHORT = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
] as const;

const MONTH_MAP: Record<string, number> = {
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

const WEEKDAY_MAP: Record<string, number> = {
  sun: 0,
  mon: 1,
  tue: 2,
  wed: 3,
  thu: 4,
  fri: 5,
  sat: 6,
};

export interface LocalDateParts {
  year: number;
  month: number; // 0-11
  day: number; // 1-31
  weekday: number; // 0=Sun..6=Sat
}

/**
 * Extracts the user's local calendar date (year, month 0-11, day, weekday 0-6)
 * for a given ISO timestamp in a specific IANA timezone.
 */
export function getLocalDateParts(
  referenceTimeIso: string,
  timezone = "UTC"
): LocalDateParts {
  const date = new Date(referenceTimeIso);
  const safeDate = Number.isNaN(date.getTime()) ? new Date() : date;

  let safeTz = timezone || "UTC";
  try {
    Intl.DateTimeFormat("en-US", { timeZone: safeTz }).format(safeDate);
  } catch {
    safeTz = "UTC";
  }

  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: safeTz,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    weekday: "short",
  }).formatToParts(safeDate);

  const year = Number(parts.find((p) => p.type === "year")?.value ?? safeDate.getUTCFullYear());
  const month = Number(parts.find((p) => p.type === "month")?.value ?? safeDate.getUTCMonth() + 1) - 1;
  const day = Number(parts.find((p) => p.type === "day")?.value ?? safeDate.getUTCDate());
  const wdStr = (parts.find((p) => p.type === "weekday")?.value ?? "Mon")
    .slice(0, 3)
    .toLowerCase();
  const weekday = WEEKDAY_MAP[wdStr] ?? 1;

  return { year, month, day, weekday };
}

/**
 * Formats the user's local date and weekday for LLM prompt grounding, e.g.:
 * "Monday, Nov 30, 2026 (Asia/Ho_Chi_Minh)"
 */
export function formatLocalReferenceDate(
  referenceTimeIso: string,
  timezone = "UTC"
): string {
  const local = getLocalDateParts(referenceTimeIso, timezone);
  const fullWeekdays = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  return `${fullWeekdays[local.weekday]}, ${MONTH_SHORT[local.month]} ${local.day}, ${local.year} (${timezone || "UTC"})`;
}

function addCalendarDays(
  base: LocalDateParts,
  daysToAdd: number
): LocalDateParts {
  const utc = new Date(Date.UTC(base.year, base.month, base.day + daysToAdd));
  return {
    year: utc.getUTCFullYear(),
    month: utc.getUTCMonth(),
    day: utc.getUTCDate(),
    weekday: utc.getUTCDay(),
  };
}

function addBusinessDays(
  base: LocalDateParts,
  businessDays: number
): LocalDateParts {
  let cursor = base;
  let added = 0;
  while (added < businessDays) {
    cursor = addCalendarDays(cursor, 1);
    if (cursor.weekday !== 0 && cursor.weekday !== 6) {
      added += 1;
    }
  }
  return cursor;
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function extractClockTime(text: string): {
  label: string;
  isoTime: string;
} | null {
  if (/\bnoon\b/i.test(text)) {
    return { label: "12:00 PM", isoTime: "12:00" };
  }
  if (/\bmidnight\b/i.test(text)) {
    return { label: "12:00 AM", isoTime: "00:00" };
  }
  const m = text.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i);
  if (m) {
    const rawH = Number(m[1]);
    const min = Number(m[2] ?? "0");
    const mer = m[3]!.toLowerCase();
    if (rawH >= 1 && rawH <= 12 && min >= 0 && min <= 59) {
      let h24 = rawH % 12;
      if (mer === "pm") h24 += 12;
      return {
        label: `${rawH}${min > 0 ? `:${pad2(min)}` : ""} ${mer.toUpperCase()}`,
        isoTime: `${pad2(h24)}:${pad2(min)}`,
      };
    }
  }
  const m24 = text.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
  if (m24) {
    const h24 = Number(m24[1]);
    const min = Number(m24[2]);
    const mer = h24 >= 12 ? "PM" : "AM";
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return {
      label: `${h12}:${pad2(min)} ${mer}`,
      isoTime: `${pad2(h24)}:${pad2(min)}`,
    };
  }
  return null;
}

function extractTimeOfDaySuffix(text: string): string | null {
  if (/\bmorning\b/i.test(text)) return "Morning";
  if (/\bafternoon\b/i.test(text)) return "Afternoon";
  if (/\bevening\b/i.test(text)) return "Evening";
  if (/\b(?:eod|end\s+of\s+day)\b/i.test(text)) return "EOD";
  return null;
}

function buildResolved(
  target: LocalDateParts,
  rawText: string
): ResolvedDeadline {
  const clock = extractClockTime(rawText);
  const tod = !clock ? extractTimeOfDaySuffix(rawText) : null;
  const isoDate = `${target.year}-${pad2(target.month + 1)}-${pad2(target.day)}`;
  const datePart = `${WEEKDAY_SHORT[target.weekday]}, ${MONTH_SHORT[target.month]} ${target.day}`;

  return {
    normalizedIso: clock ? `${isoDate}T${clock.isoTime}` : isoDate,
    displayLabel: clock
      ? `${datePart} · ${clock.label}`
      : tod
        ? `${datePart} · ${tod}`
        : datePart,
    year: target.year,
    month: target.month,
    day: target.day,
    hasExplicitTime: Boolean(clock),
  };
}

/**
 * Deterministically resolves relative, weekday, and calendar deadline phrases
 * (e.g., "tomorrow", "tomorrow afternoon", "next Monday", "by Friday 3 PM",
 * "in 2 business days", "December 3", "2026-12-05") against the user's local
 * date in their IANA timezone.
 *
 * Returns null for non-resolvable event-based or vague phrases ("before the board call", "soon", "ASAP").
 */
export function resolveRelativeDeadline(
  rawText: string | null | undefined,
  referenceTimeIso: string,
  timezone = "UTC"
): ResolvedDeadline | null {
  if (!rawText || !rawText.trim()) return null;
  const text = rawText.trim();
  const base = getLocalDateParts(referenceTimeIso, timezone);

  // 1. Explicit ISO date (YYYY-MM-DD)
  const isoMatch = text.match(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/);
  if (isoMatch) {
    const y = Number(isoMatch[1]);
    const m = Number(isoMatch[2]) - 1;
    const d = Number(isoMatch[3]);
    if (m >= 0 && m <= 11 && d >= 1 && d <= 31) {
      const utc = new Date(Date.UTC(y, m, d));
      return buildResolved(
        {
          year: utc.getUTCFullYear(),
          month: utc.getUTCMonth(),
          day: utc.getUTCDate(),
          weekday: utc.getUTCDay(),
        },
        text
      );
    }
  }

  // 2. Explicit Month + Day (e.g. "December 3", "Dec 5, 2026", "May 8")
  const monthDayMatch = text.match(
    /\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s*(\d{4}))?\b/i
  );
  if (monthDayMatch) {
    const mIdx = MONTH_MAP[monthDayMatch[1]!.slice(0, 3).toLowerCase()];
    const dayNum = Number(monthDayMatch[2]);
    if (mIdx !== undefined && dayNum >= 1 && dayNum <= 31) {
      let yearNum = monthDayMatch[3] ? Number(monthDayMatch[3]) : base.year;
      if (!monthDayMatch[3]) {
        // If the date is > 60 days in the past relative to base, assume next year
        const candidateUtc = Date.UTC(yearNum, mIdx, dayNum);
        const baseUtc = Date.UTC(base.year, base.month, base.day);
        if (candidateUtc < baseUtc - 60 * 86_400_000) {
          yearNum += 1;
        }
      }
      const utc = new Date(Date.UTC(yearNum, mIdx, dayNum));
      return buildResolved(
        {
          year: utc.getUTCFullYear(),
          month: utc.getUTCMonth(),
          day: utc.getUTCDate(),
          weekday: utc.getUTCDay(),
        },
        text
      );
    }
  }

  // 3. "day after tomorrow"
  if (/\bday\s+after\s+tomorrow\b/i.test(text)) {
    return buildResolved(addCalendarDays(base, 2), text);
  }

  // 4. "tomorrow" (including "tomorrow morning/afternoon/evening")
  if (/\btomorrow\b/i.test(text)) {
    return buildResolved(addCalendarDays(base, 1), text);
  }

  // 5. "today" / "tonight" / "EOD" / "end of day"
  if (/\b(today|tonight|eod|end\s+of\s+day)\b/i.test(text)) {
    return buildResolved(base, text);
  }

  // 6. "in N business days"
  const bizDaysMatch = text.match(/\bin\s+(\d+)\s+business\s+days?\b/i);
  if (bizDaysMatch) {
    const n = Math.min(60, Math.max(1, Number(bizDaysMatch[1])));
    return buildResolved(addBusinessDays(base, n), text);
  }

  // 7. "in N days" / "in N weeks"
  const inDaysMatch = text.match(/\bin\s+(\d+)\s+days?\b/i);
  if (inDaysMatch) {
    const n = Math.min(365, Math.max(1, Number(inDaysMatch[1])));
    return buildResolved(addCalendarDays(base, n), text);
  }
  const inWeeksMatch = text.match(/\bin\s+(\d+)\s+weeks?\b/i);
  if (inWeeksMatch) {
    const n = Math.min(52, Math.max(1, Number(inWeeksMatch[1])));
    return buildResolved(addCalendarDays(base, n * 7), text);
  }

  // 8. "end of week" / "EOW" -> upcoming Friday (or today if Friday)
  if (/\b(eow|end\s+of\s+(?:the\s+)?week)\b/i.test(text)) {
    const diff = (5 - base.weekday + 7) % 7;
    return buildResolved(addCalendarDays(base, diff), text);
  }

  // 9. Weekday phrases: "next Monday", "this Friday", "by Thursday", "Monday"
  const wdMatch = text.match(
    /\b(next|this)?\s*(mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rsday)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)\b/i
  );
  if (wdMatch) {
    const modifier = wdMatch[1]?.toLowerCase() ?? "";
    const targetWd = WEEKDAY_MAP[wdMatch[2]!.slice(0, 3).toLowerCase()];
    if (targetWd !== undefined) {
      let diff = (targetWd - base.weekday + 7) % 7;
      if (modifier === "next") {
        // Compute Monday-based week offset: "next <weekday>" jumps to the following calendar week
        // e.g. on Mon Nov 30, "next Monday" => +7 (Dec 7); on Wed Dec 2, "next Monday" => +5 (Dec 7);
        // on Mon Nov 30, "next Friday" => +11 (Dec 11)
        const isoToday = base.weekday === 0 ? 7 : base.weekday; // Mon=1..Sun=7
        const isoTarget = targetWd === 0 ? 7 : targetWd;
        diff = 7 - isoToday + isoTarget;
      } else if (diff === 0 && modifier !== "this") {
        // Bare weekday matching today (e.g. "by Monday" said on Monday) -> next week (+7)
        diff = 7;
      }
      return buildResolved(addCalendarDays(base, diff), text);
    }
  }

  return null;
}
