import type { RaceStatus } from "@/types/benchmark";

export type RaceEvent = "START" | "COUNTDOWN_DONE" | "BENCHMARK_READY" | "FINISH" | "FAIL" | "RESET";

const transitions: Record<RaceStatus, Partial<Record<RaceEvent, RaceStatus>>> = {
  idle: { START: "countdown", RESET: "idle" },
  countdown: { COUNTDOWN_DONE: "compiling", FAIL: "failed", RESET: "idle" },
  compiling: { BENCHMARK_READY: "running", FAIL: "failed", RESET: "idle" },
  running: { FINISH: "completed", FAIL: "failed", RESET: "idle" },
  completed: { START: "countdown", RESET: "idle" },
  failed: { START: "countdown", RESET: "idle" },
  "timed-out": { START: "countdown", RESET: "idle" },
};

export function transitionRace(state: RaceStatus, event: RaceEvent): RaceStatus {
  return transitions[state][event] || state;
}
