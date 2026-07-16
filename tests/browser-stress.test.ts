import { afterEach, describe, expect, it, vi } from "vitest";
import { runBrowserStress } from "@/lib/benchmark/browser-stress";

describe("browser stress bridge", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("returns the measured worker payload and terminates the worker", async () => {
    const terminate = vi.fn();
    class MockWorker {
      onmessage: ((event: MessageEvent) => void) | null = null;
      onerror: (() => void) | null = null;
      terminate = terminate;
      postMessage() {
        queueMicrotask(() => this.onmessage?.({ data: {
          type: "complete",
          measuredDurationMs: 10_004,
          operations: 5_000_000,
          operationsPerSecond: 499_800,
          iterations: 42,
          checksum: 1234,
          workload: "Dense floating-point matrix multiplication",
          implementation: "JavaScript Web Worker",
        } } as MessageEvent));
      }
    }

    vi.stubGlobal("Worker", MockWorker);
    const result = await runBrowserStress({ algorithmId: "matrix-multiply", inputSize: 384, durationMs: 10_000, seed: 7 });

    expect(result.measuredDurationMs).toBe(10_004);
    expect(result.operations).toBe(5_000_000);
    expect(terminate).toHaveBeenCalledOnce();
  });
});
