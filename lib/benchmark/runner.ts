import type { BenchmarkRequest, BenchmarkResult, BenchmarkRunner } from "@/types/benchmark";
import { runSimulation } from "@/lib/simulation/engine";

export class SimulationBenchmarkRunner implements BenchmarkRunner {
  runBenchmark(request: BenchmarkRequest) {
    return runSimulation(request);
  }
}

export class RemoteBenchmarkRunner implements BenchmarkRunner {
  async runBenchmark(request: BenchmarkRequest): Promise<BenchmarkResult> {
    const response = await fetch("/api/benchmark", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(request),
    });
    if (!response.ok) throw new Error("Benchmark service unavailable");
    return response.json() as Promise<BenchmarkResult>;
  }
}

export function createBenchmarkRunner(mode: BenchmarkRequest["mode"]): BenchmarkRunner {
  return mode === "real" ? new RemoteBenchmarkRunner() : new SimulationBenchmarkRunner();
}
