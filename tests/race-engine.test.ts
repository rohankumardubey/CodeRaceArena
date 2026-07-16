import { describe, expect, it } from "vitest";
import { normalizeRaceDurations, rankResults } from "@/lib/race-engine/normalization";
import { transitionRace } from "@/lib/race-engine/state-machine";
import type { LanguageBenchmarkResult } from "@/types/benchmark";

const entry = (languageId: LanguageBenchmarkResult["languageId"], medianTimeMs: number, status: LanguageBenchmarkResult["status"] = "completed"): LanguageBenchmarkResult => ({ languageId, medianTimeMs, minTimeMs: medianTimeMs, maxTimeMs: medianTimeMs, standardDeviationMs: 0, runTimesMs: [medianTimeMs], relativeSpeed: 1, outputHash: "same", status });

describe("race engine", () => {
  it("normalizes into watchable durations while preserving order", () => {
    const results = [entry("python", 100), entry("c", 10), entry("rust", 20)];
    const durations = normalizeRaceDurations(results, 2_000, 15_000);
    expect(durations.c).toBe(2_000);
    expect(durations.python).toBe(15_000);
    expect(durations.c).toBeLessThan(durations.rust);
  });

  it("uses a visible ten-to-twenty second race window by default", () => {
    const results = [entry("c", 10), entry("rust", 20), entry("python", 100)];
    const durations = normalizeRaceDurations(results);
    expect(durations.c).toBe(10_000);
    expect(durations.python).toBe(20_000);
  });

  it("ranks completed cars ahead of timed-out cars", () => {
    const ranked = rankResults([entry("python", 1, "timed-out"), entry("rust", 20), entry("c", 10)]);
    expect(ranked.map((result) => result.languageId)).toEqual(["c", "rust", "python"]);
  });

  it("supports legal state transitions and ignores illegal ones", () => {
    expect(transitionRace("idle", "START")).toBe("countdown");
    expect(transitionRace("countdown", "COUNTDOWN_DONE")).toBe("compiling");
    expect(transitionRace("compiling", "BENCHMARK_READY")).toBe("running");
    expect(transitionRace("running", "FINISH")).toBe("completed");
    expect(transitionRace("idle", "FINISH")).toBe("idle");
  });
});
