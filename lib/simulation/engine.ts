import { algorithmById } from "@/data/algorithms";
import { performanceProfiles } from "@/data/performance-profiles";
import { summarize } from "@/lib/statistics";
import type { BenchmarkRequest, BenchmarkResult, LanguageBenchmarkResult } from "@/types/benchmark";
import { seededRandom, stableHash } from "./seeded-random";

const quadraticAlgorithms = new Set(["bubble-sort", "insertion-sort"]);
const cubicAlgorithms = new Set(["matrix-multiply"]);
const nLogNAlgorithms = new Set(["merge-sort", "quick-sort", "heap-sort", "dijkstra", "fft", "btree-index"]);

function logarithmicWork(algorithmId: string, input: number) {
  const logN = Math.log(Math.max(2, input));
  if (quadraticAlgorithms.has(algorithmId)) return 2 * logN;
  if (cubicAlgorithms.has(algorithmId)) return 3 * logN;
  if (algorithmId === "n-queens") return input;
  if (nLogNAlgorithms.has(algorithmId)) return logN + Math.log(logN);
  if (algorithmId === "binary-search") return Math.log(logN);
  return logN;
}

function algorithmScale(algorithmId: string, input: number) {
  const algorithm = algorithmById[algorithmId];
  const minimumInput = algorithm.supportedInputSizes[0];
  const maximumInput = algorithm.supportedInputSizes.at(-1) ?? minimumInput;
  const minimumWork = logarithmicWork(algorithmId, minimumInput);
  const maximumWork = logarithmicWork(algorithmId, maximumInput);
  const selectedWork = logarithmicWork(algorithmId, input);
  const workRange = Math.max(maximumWork - minimumWork, Number.EPSILON);
  const progress = Math.min(1, Math.max(0, (selectedWork - minimumWork) / workRange));

  // The browser performs the real fixed-duration stress run. Projected language
  // medians stay finite and inside the 25 second safety envelope at every tier.
  return 60 + Math.pow(progress, 1.25) * 4_200;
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
    const startup = request.runType === "cold" ? profile.startupMs : 0;
    const network = request.networkLatency ? 35 + random() * 25 : 0;
    const runs = Array.from({ length: request.iterations }, () => {
      const variation = 1 + (random() - .5) * 2 * profile.variance;
      return Math.max(.05, (baseScale * profile.factors[algorithm.workload] + startup + network) * variation);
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
