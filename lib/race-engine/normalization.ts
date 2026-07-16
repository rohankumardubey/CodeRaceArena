import type { LanguageBenchmarkResult } from "@/types/benchmark";

export function normalizeRaceDurations(results: LanguageBenchmarkResult[], minDuration = 10_000, maxDuration = 20_000) {
  const completed = results.filter((result) => result.status === "completed");
  if (!completed.length) return Object.fromEntries(results.map((result) => [result.languageId, maxDuration]));
  const fastest = Math.min(...completed.map((result) => result.medianTimeMs));
  const slowest = Math.max(...completed.map((result) => result.medianTimeMs));
  const spread = Math.max(slowest - fastest, Number.EPSILON);
  return Object.fromEntries(results.map((result) => {
    if (result.status !== "completed") return [result.languageId, maxDuration * .82];
    const ratio = (result.medianTimeMs - fastest) / spread;
    return [result.languageId, Math.round(minDuration + ratio * (maxDuration - minDuration))];
  }));
}

export function rankResults(results: LanguageBenchmarkResult[]) {
  return [...results].sort((a, b) => {
    if (a.status === "completed" && b.status !== "completed") return -1;
    if (a.status !== "completed" && b.status === "completed") return 1;
    return a.medianTimeMs - b.medianTimeMs;
  });
}
