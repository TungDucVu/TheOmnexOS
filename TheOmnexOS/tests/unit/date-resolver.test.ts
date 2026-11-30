import { describe, expect, it } from "vitest";
import {
  formatLocalReferenceDate,
  getLocalDateParts,
  resolveRelativeDeadline,
} from "@/lib/date-resolver";

describe("Timezone-Aware Relative Deadline Resolver", () => {
  // 2026-11-30T19:40:00+07:00 == 2026-11-30T12:40:00.000Z (Monday Nov 30, 2026 in Asia/Ho_Chi_Minh)
  const refIso = "2026-11-30T12:40:00.000Z";
  const tzVN = "Asia/Ho_Chi_Minh";

  it("handles UTC midnight rollover correctly for Asia/Ho_Chi_Minh vs America/New_York", () => {
    // 2026-11-30T18:30:00.000Z is ALREADY Tuesday Dec 1, 2026 (01:30 AM) in Asia/Ho_Chi_Minh,
    // while still Monday Nov 30, 2026 (13:30 PM) in America/New_York!
    const rolloverIso = "2026-11-30T18:30:00.000Z";
    const vn = getLocalDateParts(rolloverIso, tzVN);
    const ny = getLocalDateParts(rolloverIso, "America/New_York");

    expect(vn).toEqual({ year: 2026, month: 11, day: 1, weekday: 2 }); // Tue Dec 1
    expect(ny).toEqual({ year: 2026, month: 10, day: 30, weekday: 1 }); // Mon Nov 30

    const vnTomorrow = resolveRelativeDeadline("tomorrow afternoon", rolloverIso, tzVN);
    const nyTomorrow = resolveRelativeDeadline("tomorrow afternoon", rolloverIso, "America/New_York");
    expect(vnTomorrow?.normalizedIso).toBe("2026-12-02");
    expect(nyTomorrow?.normalizedIso).toBe("2026-12-01");
  });

  it("resolves tomorrow, next Monday, by Friday, in 2 business days, and December 3 accurately", () => {
    expect(formatLocalReferenceDate(refIso, tzVN)).toBe(
      "Monday, Nov 30, 2026 (Asia/Ho_Chi_Minh)"
    );

    const tomorrow = resolveRelativeDeadline("tomorrow afternoon", refIso, tzVN);
    expect(tomorrow?.normalizedIso).toBe("2026-12-01");
    expect(tomorrow?.displayLabel).toBe("Tue, Dec 1 · Afternoon");

    const nextMon = resolveRelativeDeadline("next Monday", refIso, tzVN);
    expect(nextMon?.normalizedIso).toBe("2026-12-07");
    expect(nextMon?.displayLabel).toBe("Mon, Dec 7");

    const byFri = resolveRelativeDeadline("by Friday 3 PM", refIso, tzVN);
    expect(byFri?.normalizedIso).toBe("2026-12-04T15:00");
    expect(byFri?.displayLabel).toBe("Fri, Dec 4 · 3 PM");

    const dec3 = resolveRelativeDeadline("December 3", refIso, tzVN);
    expect(dec3?.normalizedIso).toBe("2026-12-03");
    expect(dec3?.displayLabel).toBe("Thu, Dec 3");

    // Mon Nov 30 + 5 business days => Mon Dec 7 (skips Sat Dec 5 & Sun Dec 6)
    const biz = resolveRelativeDeadline("in 5 business days", refIso, tzVN);
    expect(biz?.normalizedIso).toBe("2026-12-07");
  });

  it("returns null for event-based or vague phrases", () => {
    expect(resolveRelativeDeadline("before the board call", refIso, tzVN)).toBeNull();
    expect(resolveRelativeDeadline("ASAP", refIso, tzVN)).toBeNull();
    expect(resolveRelativeDeadline("soon", refIso, tzVN)).toBeNull();
  });
});
