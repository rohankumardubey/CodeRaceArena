"use client";

import { AlertTriangle, Check, Clock3, Gauge, LoaderCircle } from "lucide-react";
import { languageById } from "@/data/languages";
import { rankResults } from "@/lib/race-engine/normalization";
import { formatMs } from "@/lib/utils";
import type { BenchmarkResult, LanguageId, RaceStatus } from "@/types/benchmark";
import { carModelByLanguage, RaceCar } from "./race-car";

type Props = {
  result: BenchmarkResult | null;
  languageIds: LanguageId[];
  positions: Partial<Record<LanguageId, number>>;
  completed: Partial<Record<LanguageId, boolean>>;
  phase: RaceStatus;
  elapsed: number;
};

export function RaceTrack({ result, languageIds, positions, completed, phase, elapsed }: Props) {
  const entries = result?.results || languageIds.map((languageId) => ({ languageId, runTimesMs: [], medianTimeMs: 0, minTimeMs: 0, maxTimeMs: 0, standardDeviationMs: 0, relativeSpeed: 1, outputHash: "", status: "completed" as const }));
  const ranks = new Map(rankResults(entries).map((entry, index) => [entry.languageId, index + 1]));
  const liveRanks = new Map([...entries].sort((a, b) => (positions[b.languageId] || 0) - (positions[a.languageId] || 0)).map((entry, index) => [entry.languageId, index + 1]));

  return (
    <section className="track-panel overflow-hidden rounded-lg border border-white/[.08] bg-[#0b0d0f]/92 shadow-[0_20px_60px_rgba(0,0,0,.35)]" aria-label="Race track">
      <div className="flex items-center justify-between border-b border-white/[.07] bg-white/[.025] px-4 py-3">
        <div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-zinc-500">Sector 01 · Runtime sprint</p><h2 className="mt-1 text-sm font-bold">Live timing track</h2></div>
        <div className="flex items-center gap-4 font-mono text-[10px] uppercase tracking-wider text-zinc-500"><span><Clock3 className="mr-1 inline size-3" />{(elapsed / 1_000).toFixed(2)}s</span><span><Gauge className="mr-1 inline size-3" />{phase}</span></div>
      </div>
      <div className="min-w-[760px] divide-y divide-white/[.055] overflow-hidden">
        {entries.map((entry) => {
          const language = languageById[entry.languageId];
          const model = carModelByLanguage[entry.languageId];
          const progress = positions[entry.languageId] || 0;
          const done = completed[entry.languageId] || false;
          const failed = phase === "failed";
          const liveRank = liveRanks.get(entry.languageId);
          const statusLabel = failed ? "failed" : phase === "idle" ? "waiting" : done ? entry.status : phase === "compiling" ? "compiling" : "running";

          return (
            <div key={entry.languageId} className="race-lane group grid grid-cols-[122px_1fr_138px] items-center gap-3 px-3 py-2.5">
              <div className="flex min-w-0 items-center gap-2">
                <span className="grid size-7 shrink-0 place-items-center rounded-sm border text-[9px] font-black" style={{ color: language.color, borderColor: `${language.color}55`, background: `${language.color}12` }}>{language.initials}</span>
                <div className="min-w-0"><p className="truncate text-xs font-bold">{language.name}</p><p className="truncate text-[9px] uppercase tracking-wider text-zinc-600">{model.name}</p></div>
              </div>
              <div className="race-track-lane relative h-12 overflow-hidden rounded-sm border border-white/[.045] bg-black/45">
                <div className="absolute inset-0 track-lines opacity-70" />
                <div className="absolute inset-y-0 left-12 right-[52px]">
                  <div className="race-progress-fill absolute inset-y-0 left-0 bg-gradient-to-r from-transparent via-white/[.025] to-white/[.06]" style={{ width: `${progress}%` }} />
                  <div className="finish-line absolute inset-y-0 right-0 w-2 -translate-x-1/2 opacity-65" />
                  <div className="race-car-position absolute top-1/2" style={{ left: `${progress}%` }}>
                    <RaceCar languageId={entry.languageId} color={language.color} initials={language.initials} moving={!done && phase === "running"} />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-[34px_1fr] items-center gap-2">
                <span className="font-mono text-lg font-black italic text-zinc-600">{failed ? "—" : done ? ranks.get(entry.languageId) : liveRank}{!failed && <sup className="ml-0.5 text-[8px] not-italic">P</sup>}</span>
                <div className="min-w-0">
                  <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider" style={{ color: done && entry.status === "completed" ? language.color : undefined }}>
                    {failed ? <AlertTriangle className="size-3 text-red-400" /> : phase === "idle" ? <Clock3 className="size-3 text-zinc-600" /> : entry.status === "timed-out" && done ? <AlertTriangle className="size-3 text-amber-400" /> : done ? <Check className="size-3" /> : <LoaderCircle className="size-3 animate-spin text-zinc-500" />}
                    {statusLabel}
                  </p>
                  <p className="mt-0.5 truncate font-mono text-[10px] text-zinc-500">{failed ? "Benchmark did not start" : phase === "idle" ? language.toolchain : <>{done ? formatMs(entry.medianTimeMs) : formatMs((entry.medianTimeMs * progress) / 100)} · {entry.relativeSpeed.toFixed(2)}×</>}</p>
                </div>
              </div>
            </div>
          );
        })}
        {!entries.length && <div className="grid min-h-[420px] place-items-center text-center"><div><FlagGraphic /><p className="mt-5 text-sm font-semibold text-zinc-400">No cars on the grid.</p><p className="mt-1 text-xs text-zinc-600">Select at least one language to stage the race.</p></div></div>}
      </div>
    </section>
  );
}

function FlagGraphic() {
  return <div className="mx-auto grid size-16 grid-cols-4 overflow-hidden rounded border border-white/10 opacity-40">{Array.from({ length: 16 }, (_, i) => <span key={i} className={(i + Math.floor(i / 4)) % 2 ? "bg-white/70" : "bg-black"} />)}</div>;
}
