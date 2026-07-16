"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { normalizeRaceDurations } from "@/lib/race-engine/normalization";
import type { BenchmarkResult, LanguageId } from "@/types/benchmark";

export type RaceFrame = {
  positions: Partial<Record<LanguageId, number>>;
  completed: Partial<Record<LanguageId, boolean>>;
  elapsed: number;
  finished: boolean;
};

const emptyFrame: RaceFrame = { positions: {}, completed: {}, elapsed: 0, finished: false };

export function calculateRaceFrame(result: BenchmarkResult, durations: Record<string, number>, elapsed: number): RaceFrame {
  const positions: Partial<Record<LanguageId, number>> = {};
  const completed: Partial<Record<LanguageId, boolean>> = {};
  let allDone = true;

  result.results.forEach((entry) => {
    const duration = durations[entry.languageId];
    const rawProgress = Math.min(1, elapsed / duration);
    const smoothProgress = rawProgress * rawProgress * (3 - 2 * rawProgress);
    const finishPosition = entry.status === "completed" ? 100 : entry.status === "timed-out" ? 77 : 38;
    positions[entry.languageId] = smoothProgress * finishPosition;
    completed[entry.languageId] = rawProgress >= 1;
    if (rawProgress < 1) allDone = false;
  });

  return { positions, completed, elapsed, finished: allDone };
}

export function useRaceAnimation(result: BenchmarkResult | null, replayKey: number) {
  const [raceFrame, setRaceFrame] = useState<RaceFrame>(emptyFrame);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const pauseStartRef = useRef(0);
  const pausedTotalRef = useRef(0);

  useEffect(() => { pausedRef.current = paused; }, [paused]);

  const togglePause = useCallback(() => {
    setPaused((value) => {
      if (!value) pauseStartRef.current = performance.now();
      else pausedTotalRef.current += performance.now() - pauseStartRef.current;
      return !value;
    });
  }, []);

  useEffect(() => {
    if (!result) {
      const resetFrame = requestAnimationFrame(() => {
        setRaceFrame(emptyFrame);
        setPaused(false);
      });
      return () => cancelAnimationFrame(resetFrame);
    }

    const durations = normalizeRaceDurations(result.results);
    const started = performance.now();
    pausedTotalRef.current = 0;
    pausedRef.current = false;
    let animationFrame = 0;

    const update = (now: number) => {
      if (pausedRef.current) {
        animationFrame = requestAnimationFrame(update);
        return;
      }

      const elapsed = Math.max(0, now - started - pausedTotalRef.current);
      const nextFrame = calculateRaceFrame(result, durations, elapsed);
      setRaceFrame(nextFrame);
      if (!nextFrame.finished) animationFrame = requestAnimationFrame(update);
    };

    animationFrame = requestAnimationFrame((now) => {
      setPaused(false);
      update(now);
    });
    return () => cancelAnimationFrame(animationFrame);
  }, [result, replayKey]);

  return { ...raceFrame, paused, togglePause };
}
