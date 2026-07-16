"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Activity } from "lucide-react";
import { toast } from "sonner";
import { algorithms, algorithmById } from "@/data/algorithms";
import { languages, languageById } from "@/data/languages";
import { runBrowserStress } from "@/lib/benchmark/browser-stress";
import { createBenchmarkRunner } from "@/lib/benchmark/runner";
import { rankResults } from "@/lib/race-engine/normalization";
import { saveHistory } from "@/lib/storage/history";
import type { BenchmarkRequest, BenchmarkResult, RaceStatus } from "@/types/benchmark";
import { AlgorithmDetails } from "@/components/algorithm/algorithm-details";
import { ResultsDashboard } from "@/components/charts/results-dashboard";
import { RaceControls } from "@/components/controls/race-controls";
import { SettingsDialog } from "@/components/controls/settings-dialog";
import { Countdown } from "./countdown";
import { RaceTrack } from "./race-track";
import { useRaceAnimation } from "./use-race-animation";

const initialRequest: BenchmarkRequest = {
  algorithmId: "quick-sort",
  languageIds: languages.map((language) => language.id),
  inputSize: algorithmById["quick-sort"].defaultInputSize,
  iterations: 7,
  warmupIterations: 0,
  timeoutMs: 25_000,
  stressDurationMs: 10_000,
  seed: 20260717,
  mode: "simulation",
  runType: "warm",
  networkLatency: false,
};

export function RaceArena() {
  const [request, setRequest] = useState(initialRequest);
  const [result, setResult] = useState<BenchmarkResult | null>(null);
  const [phase, setPhase] = useState<RaceStatus>("idle");
  const [countdown, setCountdown] = useState<string | null>(null);
  const [calibrationProgress, setCalibrationProgress] = useState(0);
  const [replayKey, setReplayKey] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [lightTheme, setLightTheme] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const startedRef = useRef(0);
  const { positions, finished, paused, togglePause } = useRaceAnimation(result, replayKey);
  const algorithm = algorithmById[request.algorithmId] || algorithms[0];

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const algorithmId = params.get("algorithm");
    const seed = Number(params.get("seed"));
    const stressDurationMs = Number(params.get("stress"));
    const selected = params.get("languages")?.split(",").filter((id) => id in languageById) as BenchmarkRequest["languageIds"] | undefined;
    if (algorithmId && algorithmById[algorithmId]) {
      const frame = requestAnimationFrame(() => setRequest((current) => ({
        ...current,
        algorithmId,
        inputSize: algorithmById[algorithmId].defaultInputSize,
        seed: Number.isFinite(seed) && seed >= 0 ? seed : current.seed,
        stressDurationMs: Number.isFinite(stressDurationMs) && stressDurationMs >= 2_000 && stressDurationMs <= 20_000
          ? stressDurationMs
          : current.stressDurationMs,
        languageIds: selected?.length ? selected : current.languageIds,
      })));
      return () => cancelAnimationFrame(frame);
    }
  }, []);

  useEffect(() => {
    if (phase !== "running" || finished || paused) return;
    let frame = 0;
    const tick = () => {
      setElapsed(performance.now() - startedRef.current);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [phase, finished, paused]);

  useEffect(() => {
    if (finished && result) {
      const winner = rankResults(result.results)[0];
      if (winner) toast.success(`${languageById[winner.languageId].name} takes the win`);
    }
  }, [finished, result]);

  const startRace = async () => {
    if (!request.languageIds.length) return toast.error("Select at least one language");
    setResult(null);
    setElapsed(0);
    setCalibrationProgress(0);
    setPhase("countdown");

    for (const value of ["3", "2", "1", "GO"]) {
      setCountdown(value);
      await new Promise((resolve) => setTimeout(resolve, value === "GO" ? 650 : 720));
    }

    setCountdown(null);
    setPhase("compiling");
    try {
      const stressDurationMs = request.stressDurationMs ?? 10_000;
      const calibration = await runBrowserStress(
        {
          algorithmId: request.algorithmId,
          inputSize: request.inputSize,
          durationMs: stressDurationMs,
          seed: request.seed,
        },
        (measuredDurationMs) => setCalibrationProgress(Math.min(100, (measuredDurationMs / stressDurationMs) * 100)),
      );
      setCalibrationProgress(100);

      const next = await createBenchmarkRunner(request.mode).runBenchmark(request);
      next.calibration = calibration;
      setResult(next);
      setPhase("running");
      startedRef.current = performance.now();

      const ranked = rankResults(next.results);
      saveHistory({
        ...next,
        algorithmName: algorithm.name,
        winner: ranked[0]?.languageId,
        runtimeMetadata: Object.fromEntries(request.languageIds.map((id) => [id, languageById[id].toolchain])),
      });
    } catch (error) {
      setPhase("failed");
      toast.error(error instanceof Error ? error.message : "Race failed");
    }
  };

  const reset = () => {
    setResult(null);
    setPhase("idle");
    setElapsed(0);
    setCountdown(null);
    setCalibrationProgress(0);
  };
  const replay = () => {
    if (!result) return;
    setPhase("running");
    setElapsed(0);
    startedRef.current = performance.now();
    setReplayKey((key) => key + 1);
  };
  const share = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set("algorithm", request.algorithmId);
    url.searchParams.set("seed", String(request.seed));
    url.searchParams.set("stress", String(request.stressDurationMs ?? 10_000));
    url.searchParams.set("languages", request.languageIds.join(","));
    await navigator.clipboard.writeText(url.toString());
    toast.success("Reproducible race link copied");
  };
  const save = () => {
    if (!result) return;
    toast.success("Race is saved in local history");
  };
  const toggleTheme = () => {
    setLightTheme((value) => !value);
    document.documentElement.classList.toggle("light-lab");
  };
  const displayPhase = finished ? "completed" : phase;
  const running = ["countdown", "compiling", "running"].includes(phase) && !finished;
  const fieldSummary = useMemo(
    () => request.languageIds.length === languages.length ? "Full field" : `${request.languageIds.length} selected`,
    [request.languageIds.length],
  );

  return (
    <>
      <div className="mx-auto max-w-[1680px] space-y-3 px-3 py-3 lg:px-5">
        <div className="flex flex-wrap items-end justify-between gap-3 px-1 pb-1">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.2em] text-red-400">Benchmark session / {request.seed}</p>
            <h1 className="mt-1 text-2xl font-black tracking-[-.04em] sm:text-3xl">Runtime Grand Prix</h1>
          </div>
          <div className="flex gap-5 text-right">
            <Summary label="Field" value={fieldSummary} />
            <Summary label="Stress" value={`${((request.stressDurationMs ?? 10_000) / 1_000).toFixed(0)}s actual`} />
            <Summary label="Race" value="10–20s" />
            <Summary label="Model" value="No JIT bonus" />
            <Summary label="Runs" value={`${request.iterations} raw`} />
          </div>
        </div>

        <RaceControls request={request} onChange={setRequest} onStart={startRace} onReset={reset} onReplay={replay} onSave={save} onShare={share} onSettings={() => setSettingsOpen(true)} onTheme={toggleTheme} lightTheme={lightTheme} running={running} paused={paused} onPause={togglePause} hasResult={Boolean(result)} />

        {phase === "compiling" && (
          <StressCalibrationBanner
            algorithmName={algorithm.name}
            durationMs={request.stressDurationMs ?? 10_000}
            progress={calibrationProgress}
          />
        )}

        <div className="overflow-x-auto">
          <RaceTrack result={result} languageIds={request.languageIds} positions={positions} phase={displayPhase} elapsed={elapsed} />
        </div>
        {result && <ResultsDashboard result={result} />}
        <AlgorithmDetails algorithm={algorithm} />
      </div>
      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} request={request} onChange={setRequest} />
      <Countdown value={countdown} />
    </>
  );
}

function StressCalibrationBanner({ algorithmName, durationMs, progress }: { algorithmName: string; durationMs: number; progress: number }) {
  const elapsedSeconds = (durationMs * progress / 100) / 1_000;
  return (
    <section className="overflow-hidden rounded-lg border border-cyan-300/20 bg-cyan-300/[.04] p-4" aria-live="polite" aria-label="Actual browser stress test">
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-md border border-cyan-300/20 bg-cyan-300/[.06] text-cyan-300">
          <Activity className="size-4 animate-pulse" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[.2em] text-cyan-300">Actual browser CPU measurement</p>
              <h2 className="mt-1 text-sm font-bold">Running {algorithmName} stress workload in a Web Worker</h2>
            </div>
            <p className="font-mono text-xs text-cyan-200">{elapsedSeconds.toFixed(1)}s / {(durationMs / 1_000).toFixed(1)}s</p>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-black/40">
            <div className="h-full rounded-full bg-gradient-to-r from-cyan-500 via-sky-300 to-white transition-[width] duration-300" style={{ width: `${progress}%` }} />
          </div>
          <p className="mt-2 text-[10px] leading-relaxed text-zinc-500">This is real computation on this device. The language cars start afterward and use seeded projections for a fair, reproducible visual comparison.</p>
        </div>
      </div>
    </section>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div className="hidden sm:block">
      <p className="text-[9px] font-bold uppercase tracking-wider text-zinc-600">{label}</p>
      <p className="mt-1 font-mono text-[10px] text-zinc-300">{value}</p>
    </div>
  );
}
