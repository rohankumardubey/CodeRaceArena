"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { normalizeRaceDurations } from "@/lib/race-engine/normalization";
import type { BenchmarkResult, LanguageId } from "@/types/benchmark";

export function useRaceAnimation(result: BenchmarkResult | null, replayKey: number) {
  const [positions, setPositions] = useState<Partial<Record<LanguageId, number>>>({});
  const [finished, setFinished] = useState(false);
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
      const resetFrame = requestAnimationFrame(() => { setPositions({}); setFinished(false); });
      return () => cancelAnimationFrame(resetFrame);
    }
    const durations = normalizeRaceDurations(result.results);
    const started = performance.now();
    pausedTotalRef.current = 0;
    let frame = 0;
    const update = (now: number) => {
      if (pausedRef.current) { frame = requestAnimationFrame(update); return; }
      const elapsed = now - started - pausedTotalRef.current;
      const next: Partial<Record<LanguageId, number>> = {};
      let allDone = true;
      result.results.forEach((entry) => {
        const duration = durations[entry.languageId];
        const cap = entry.status === "completed" ? 100 : entry.status === "timed-out" ? 77 : 38;
        const raw = Math.min(1, elapsed / duration);
        const eased = 1 - Math.pow(1 - raw, 3);
        next[entry.languageId] = eased * cap;
        if (raw < 1) allDone = false;
      });
      setPositions(next);
      if (allDone) setFinished(true);
      else { setFinished(false); frame = requestAnimationFrame(update); }
    };
    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [result, replayKey]);

  return { positions, finished, paused, togglePause };
}
