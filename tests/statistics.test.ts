import { describe, expect, it } from "vitest";
import { median, standardDeviation, summarize } from "@/lib/statistics";
import { formatDateTime, formatNumber } from "@/lib/utils";

describe("statistics", () => {
  it("calculates median for odd and even samples", () => {
    expect(median([9, 1, 5])).toBe(5);
    expect(median([4, 1, 3, 2])).toBe(2.5);
  });

  it("calculates population standard deviation and summary", () => {
    expect(standardDeviation([2, 4, 4, 4, 5, 5, 7, 9])).toBe(2);
    expect(summarize([3, 1, 2])).toMatchObject({ median: 2, min: 1, max: 3 });
  });

  it("uses deterministic formatting across server and browser locales", () => {
    expect(formatNumber(100_000)).toBe("100,000");
    expect(formatDateTime("2026-07-17T00:00:00Z")).toBe("Jul 17, 2026, 12:00 AM UTC");
  });
});
