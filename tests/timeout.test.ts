import { describe, expect, it } from "vitest";
import { runSimulation } from "@/lib/simulation/engine";

describe("timeout handling", () => {
  it("marks results that exceed the configured limit", async () => {
    const result = await runSimulation({ algorithmId: "matrix-multiply", languageIds: ["python"], inputSize: 256, iterations: 3, warmupIterations: 0, timeoutMs: .001, seed: 9, mode: "simulation", runType: "cold" });
    expect(result.results[0].status).toBe("timed-out");
    expect(result.results[0].error).toContain("Exceeded");
  });
});
