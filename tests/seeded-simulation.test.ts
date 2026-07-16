import { describe, expect, it } from "vitest";
import { runSimulation } from "@/lib/simulation/engine";
import type { BenchmarkRequest } from "@/types/benchmark";

const request: BenchmarkRequest = { algorithmId: "quick-sort", languageIds: ["c", "rust", "java", "python"], inputSize: 100_000, iterations: 7, warmupIterations: 3, timeoutMs: 12_000, seed: 42, mode: "simulation", runType: "warm", networkLatency: false };

describe("seeded simulation", () => {
  it("reproduces run values with the same seed", async () => {
    const first = await runSimulation(request);
    const second = await runSimulation(request);
    expect(first.results).toEqual(second.results);
  });

  it("changes results when the seed changes", async () => {
    const first = await runSimulation(request);
    const second = await runSimulation({ ...request, seed: 43 });
    expect(first.results[0].runTimesMs).not.toEqual(second.results[0].runTimesMs);
  });

  it("does not give Java a language-specific JIT discount", async () => {
    const result = await runSimulation({
      ...request,
      languageIds: ["cpp", "java"],
      inputSize: 5_000_000,
      iterations: 21,
      warmupIterations: 50,
    });
    const cpp = result.results.find((entry) => entry.languageId === "cpp")!;
    const java = result.results.find((entry) => entry.languageId === "java")!;
    expect(cpp.medianTimeMs).toBeLessThan(java.medianTimeMs);
  });
});
