import type { BenchmarkRequest, BenchmarkRunner } from "@/types/benchmark";
import { runSimulation } from "@/lib/simulation/engine";

export class SimulationBenchmarkRunner implements BenchmarkRunner {
  runBenchmark(request: BenchmarkRequest) {
    return runSimulation(request);
  }
}

export function createBenchmarkRunner(mode: BenchmarkRequest["mode"]): BenchmarkRunner {
  void mode;
  return new SimulationBenchmarkRunner();
}
