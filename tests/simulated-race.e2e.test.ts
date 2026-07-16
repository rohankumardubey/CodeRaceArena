import { describe, expect, it } from "vitest";
import { languages } from "@/data/languages";
import { createBenchmarkRunner, SimulationBenchmarkRunner } from "@/lib/benchmark/runner";
import { normalizeRaceDurations, rankResults } from "@/lib/race-engine/normalization";

describe("simulated race end to end", () => {
  it("completes a full 15-language grid with validated outputs and ordered animation", async () => {
    const runner = new SimulationBenchmarkRunner();
    const result = await runner.runBenchmark({ algorithmId: "prime-sieve", languageIds: languages.map((language) => language.id), inputSize: 1_000_000, iterations: 7, warmupIterations: 3, timeoutMs: 12_000, seed: 20260717, mode: "simulation", runType: "warm" });
    expect(result.simulated).toBe(true);
    expect(result.results).toHaveLength(15);
    expect(new Set(result.results.map((entry) => entry.outputHash)).size).toBe(1);
    const ranked = rankResults(result.results);
    const durations = normalizeRaceDurations(result.results);
    expect(durations[ranked[0].languageId]).toBeLessThanOrEqual(durations[ranked[ranked.length - 1].languageId]);
    expect(result.results.every((entry) => entry.runTimesMs.length === 7)).toBe(true);
  });

  it("never calls an unavailable remote service for legacy real-mode requests", async () => {
    const result = await createBenchmarkRunner("real").runBenchmark({ algorithmId: "quick-sort", languageIds: ["c"], inputSize: 100_000, iterations: 1, warmupIterations: 0, timeoutMs: 25_000, seed: 1, mode: "real" });
    expect(result.simulated).toBe(true);
    expect(result.results).toHaveLength(1);
  });
});
