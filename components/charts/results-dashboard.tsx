"use client";

import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Activity, Binary, Cpu, Gauge, Medal, Sigma, TimerReset, Trophy } from "lucide-react";
import { languageById } from "@/data/languages";
import { rankResults } from "@/lib/race-engine/normalization";
import { formatMs, formatNumber } from "@/lib/utils";
import type { BenchmarkResult } from "@/types/benchmark";
import { Badge } from "@/components/ui/badge";
import { TimingTable } from "./timing-table";

export function ResultsDashboard({ result }: { result: BenchmarkResult }) {
  const ranked = rankResults(result.results);
  const chart = ranked.map((entry) => ({
    name: languageById[entry.languageId].name,
    time: entry.medianTimeMs,
    speed: entry.relativeSpeed,
    variance: entry.standardDeviationMs,
    color: languageById[entry.languageId].color,
  }));
  const completedChart = chart.filter((entry) => Number.isFinite(entry.speed) && entry.speed > 0);
  const podium = ranked.filter((entry) => entry.status === "completed").slice(0, 3);
  const trend = ranked[0]?.runTimesMs.map((time, index) => ({ run: index + 1, time })) || [];
  const memory = chart.map((entry, index) => ({ name: entry.name, estimate: Number((18 + entry.time * .18 + (index % 4) * 7).toFixed(1)) }));

  return (
    <section className="space-y-3" aria-label="Race results">
      {result.calibration && <CalibrationPanel calibration={result.calibration} />}

      <div className="rounded-lg border border-white/[.08] bg-[#0b0d0f]/92 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-zinc-600">Classification</p><h2 className="mt-1 text-lg font-black">Race results</h2></div>
          <Badge className="border-amber-300/20 bg-amber-300/[.05] text-amber-200">Simulated result set</Badge>
        </div>
        <div className="mt-5 grid grid-cols-3 items-end gap-2">
          {[1, 0, 2].map((podiumIndex, visualIndex) => {
            const entry = podium[podiumIndex];
            if (!entry) return <div key={podiumIndex} />;
            const language = languageById[entry.languageId];
            const heights = ["h-24", "h-32", "h-20"];
            return <div key={entry.languageId} className="text-center"><span className="mx-auto mb-2 grid size-8 place-items-center rounded-full border text-[9px] font-black" style={{ color: language.color, borderColor: `${language.color}55` }}>{language.initials}</span><p className="truncate text-xs font-bold">{language.name}</p><p className="font-mono text-[10px] text-zinc-500">{formatMs(entry.medianTimeMs)}</p><div className={`mt-2 flex ${heights[visualIndex]} items-start justify-center rounded-t border border-b-0 border-white/10 bg-gradient-to-b from-white/[.08] to-white/[.02] pt-3 text-xl font-black italic text-zinc-500`}>{podiumIndex === 0 ? <Trophy className="size-5 text-amber-300" /> : <Medal className={podiumIndex === 1 ? "size-5 text-zinc-300" : "size-5 text-orange-400"} />}</div></div>;
          })}
        </div>
      </div>

      <div className="grid gap-3 xl:grid-cols-2">
        <ChartCard title="Execution time" subtitle="Lower is faster · median milliseconds"><ResponsiveContainer width="100%" height={Math.max(240, chart.length * 26)}><BarChart data={chart} layout="vertical" margin={{ left: 8, right: 12 }}><CartesianGrid stroke="#ffffff0b" horizontal={false} /><XAxis type="number" tick={axisTick} /><YAxis dataKey="name" type="category" width={82} tick={axisTick} /><Tooltip content={<DarkTooltip suffix=" ms" />} /><Bar dataKey="time" radius={[0,4,4,0]} isAnimationActive={false}>{chart.map((entry) => <Cell key={entry.name} fill={entry.color} fillOpacity={.8} />)}</Bar></BarChart></ResponsiveContainer></ChartCard>
        <ChartCard title="Relative speed" subtitle="Multiplier versus slowest completed result">{completedChart.length ? <ResponsiveContainer width="100%" height={Math.max(240, completedChart.length * 26)}><BarChart data={completedChart} layout="vertical" margin={{ left: 8, right: 12 }}><CartesianGrid stroke="#ffffff0b" horizontal={false} /><XAxis type="number" tick={axisTick} /><YAxis dataKey="name" type="category" width={82} tick={axisTick} /><Tooltip content={<DarkTooltip suffix="×" />} /><Bar dataKey="speed" fill="#45d7ff" fillOpacity={.72} radius={[0,4,4,0]} isAnimationActive={false} /></BarChart></ResponsiveContainer> : <EmptyChartState />}</ChartCard>
        <ChartCard title="Run-to-run variance" subtitle="Standard deviation across measured iterations"><ResponsiveContainer width="100%" height={260}><LineChart data={chart}><CartesianGrid stroke="#ffffff0b" /><XAxis dataKey="name" tick={axisTick} interval={0} angle={-25} textAnchor="end" height={70} /><YAxis tick={axisTick} /><Tooltip content={<DarkTooltip suffix=" ms" />} /><Line dataKey="variance" stroke="#f6d154" strokeWidth={2} dot={{ r: 3 }} isAnimationActive={false} /></LineChart></ResponsiveContainer></ChartCard>
        <ChartCard title="Historical performance trend" subtitle={`Iteration trend for ${chart[0]?.name || "leader"}; lower is faster`}><ResponsiveContainer width="100%" height={250}><LineChart data={trend}><CartesianGrid stroke="#ffffff0b" /><XAxis dataKey="run" tick={axisTick} /><YAxis tick={axisTick} /><Tooltip content={<DarkTooltip suffix=" ms" />} /><Line type="monotone" dataKey="time" stroke="#45d7ff" strokeWidth={2} dot={{ r: 3 }} isAnimationActive={false} /></LineChart></ResponsiveContainer></ChartCard>
        <ChartCard title="Modeled memory view" subtitle="Illustrative estimate only; real runner metrics not connected"><ResponsiveContainer width="100%" height={250}><BarChart data={memory.slice(0, 10)}><CartesianGrid stroke="#ffffff0b" /><XAxis dataKey="name" tick={axisTick} interval={0} angle={-25} textAnchor="end" height={70} /><YAxis tick={axisTick} /><Tooltip content={<DarkTooltip suffix=" MB" />} /><Bar dataKey="estimate" fill="#b57bff" fillOpacity={.7} isAnimationActive={false} /></BarChart></ResponsiveContainer></ChartCard>
      </div>

      <div className="rounded-lg border border-white/[.08] bg-[#0b0d0f]/92 p-4">
        <div className="mb-3 flex items-center justify-between"><div><h3 className="text-sm font-bold">Timing table</h3><p className="text-[10px] text-zinc-600">Text-based accessible result detail</p></div><div className="flex gap-3 text-[10px] text-zinc-600"><span><TimerReset className="mr-1 inline size-3" />{result.request.iterations} runs</span><span><Sigma className="mr-1 inline size-3" />median</span></div></div>
        <TimingTable result={result} />
      </div>
    </section>
  );
}

function CalibrationPanel({ calibration }: { calibration: NonNullable<BenchmarkResult["calibration"]> }) {
  const metrics = [
    { label: "Measured time", value: formatMs(calibration.measuredDurationMs), icon: Activity },
    { label: "Throughput", value: `${formatNumber(calibration.operationsPerSecond)} ops/s`, icon: Gauge },
    { label: "Kernel passes", value: formatNumber(calibration.iterations), icon: Cpu },
    { label: "Validation checksum", value: `0x${(calibration.checksum >>> 0).toString(16).padStart(8, "0")}`, icon: Binary },
  ];

  return (
    <section className="rounded-lg border border-cyan-300/20 bg-gradient-to-br from-cyan-300/[.07] to-[#0b0d0f] p-4" aria-label="Actual browser measurement results">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[9px] font-black uppercase tracking-[.2em] text-cyan-300">Actual browser measurement</p>
          <h2 className="mt-1 text-base font-black">Real CPU work completed on this device</h2>
          <p className="mt-1 text-[10px] text-zinc-500">{calibration.workload} · {calibration.implementation} · {formatNumber(calibration.operations)} estimated operations</p>
        </div>
        <Badge className="border-cyan-300/20 bg-cyan-300/[.06] text-cyan-200">Measured, not simulated</Badge>
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-md border border-white/[.07] bg-black/20 p-3">
            <Icon className="mb-3 size-4 text-cyan-300" />
            <p className="font-mono text-sm font-bold text-zinc-100">{value}</p>
            <p className="mt-1 text-[9px] font-bold uppercase tracking-wider text-zinc-600">{label}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 border-t border-white/[.06] pt-3 text-[10px] leading-relaxed text-zinc-500">
        This measures the JavaScript workload running in your current browser. The 15-language classification below is still a deterministic model, so it should not be presented as a native cross-language benchmark.
      </p>
    </section>
  );
}

const axisTick = { fill: "#71717a", fontSize: 9 };
function ChartCard({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) { return <div className="rounded-lg border border-white/[.08] bg-[#0b0d0f]/92 p-4"><h3 className="text-xs font-bold">{title}</h3><p className="mb-3 text-[10px] text-zinc-600">{subtitle}</p>{children}</div>; }
function EmptyChartState() { return <div className="grid min-h-60 place-items-center rounded-md border border-dashed border-amber-300/15 bg-amber-300/[.025] px-6 text-center"><div><TimerReset className="mx-auto size-6 text-amber-300/60" /><p className="mt-3 text-xs font-bold text-amber-100/70">No completed results to compare</p><p className="mt-1 text-[10px] leading-4 text-zinc-600">Reduce the input tier or raise the timeout, then run the race again.</p></div></div>; }
function DarkTooltip({ active, payload, label, suffix }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string; suffix: string }) { if (!active || !payload?.length) return null; return <div className="rounded border border-white/10 bg-[#111419] px-3 py-2 text-[10px] shadow-xl"><p className="mb-1 font-bold text-zinc-300">{label}</p>{payload.map((item) => <p key={item.name} style={{ color: item.color }}>{item.name}: {Number(item.value).toFixed(2)}{suffix}</p>)}</div>; }
