import { algorithmById } from "@/data/algorithms";
import { performanceProfiles } from "@/data/performance-profiles";
import { summarize } from "@/lib/statistics";
import type { BenchmarkRequest, BenchmarkResult, LanguageBenchmarkResult } from "@/types/benchmark";
import { seededRandom, stableHash } from "./seeded-random";

function algorithmScale(algorithmId: string, input: number) {
  const n = Math.max(1, input);
  if (["bubble-sort", "insertion-sort"].includes(algorithmId)) return Math.max(2, (n * n) / 120_000);
  if (algorithmId === "matrix-multiply") return Math.max(4, (n ** 3) / 85_000);
  if (algorithmId === "n-queens") return Math.max(4, Math.exp(n - 7) * 1.9);
  if (["merge-sort", "quick-sort", "heap-sort", "dijkstra"].includes(algorithmId)) return Math.max(2, (n * Math.log2(n)) / 52_000);
  if (algorithmId === "binary-search") return Math.max(2, (n / 90_000) * Math.log2(n));
  return Math.max(2, n / 32_000);
}

export async function runSimulation(request: BenchmarkRequest): Promise<BenchmarkResult> {
  const algorithm = algorithmById[request.algorithmId];
  if (!algorithm) throw new Error("Unsupported algorithm");
  if (!algorithm.supportedInputSizes.includes(request.inputSize)) throw new Error("Unsupported input size");
  if (!request.languageIds.length) throw new Error("Select at least one language");

  const startedAt = new Date().toISOString();
  const baseScale = algorithmScale(algorithm.id, request.inputSize);
  const results: LanguageBenchmarkResult[] = request.languageIds.map((languageId, languageIndex) => {
    const profile = performanceProfiles[languageId];
    const random = seededRandom(request.seed + languageIndex * 9_973 + parseInt(stableHash(languageId), 16));
    const warm = request.runType !== "cold";
    const jitFactor = warm ? profile.jitBoost : 1;
    const startup = warm ? profile.startupMs * 0.08 : profile.startupMs;
    const network = request.networkLatency ? 35 + random() * 25 : 0;
    const runs = Array.from({ length: request.iterations }, (_, index) => {
      const warmupCurve = warm && request.warmupIterations > 0 ? 1 - Math.min(.12, (request.warmupIterations / (request.warmupIterations + index + 3)) * .18) : 1;
      const variation = 1 + (random() - .5) * 2 * profile.variance;
      return Math.max(.05, (baseScale * profile.factors[algorithm.workload] * jitFactor * warmupCurve + startup + network) * variation);
    });
    const stats = summarize(runs);
    const timedOut = stats.median > request.timeoutMs;
    return {
      languageId,
      compileTimeMs: profile.compileMs ? profile.compileMs * (.9 + random() * .2) : undefined,
      runTimesMs: runs.map((run) => Number(run.toFixed(3))),
      medianTimeMs: Number(stats.median.toFixed(3)),
      minTimeMs: Number(stats.min.toFixed(3)),
      maxTimeMs: Number(stats.max.toFixed(3)),
      standardDeviationMs: Number(stats.standardDeviation.toFixed(3)),
      relativeSpeed: 1,
      outputHash: stableHash(`${algorithm.id}:${request.inputSize}:${request.seed}`),
      status: timedOut ? "timed-out" : "completed",
      error: timedOut ? `Exceeded ${request.timeoutMs} ms timeout` : undefined,
      throughput: timedOut ? 0 : Number((request.inputSize / (stats.median / 1_000)).toFixed(1)),
    };
  });

  const completed = results.filter((result) => result.status === "completed");
  const slowest = Math.max(...completed.map((result) => result.medianTimeMs), 1);
  results.forEach((result) => {
    result.relativeSpeed = result.status === "completed" ? Number((slowest / result.medianTimeMs).toFixed(2)) : 0;
  });

  return {
    id: `race-${request.seed}-${Date.now()}`,
    request,
    startedAt,
    completedAt: new Date().toISOString(),
    results,
    simulated: true,
  };
}
