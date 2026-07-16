import { languageById } from "@/data/languages";
import { rankResults } from "@/lib/race-engine/normalization";
import { formatMs, formatNumber } from "@/lib/utils";
import type { BenchmarkResult } from "@/types/benchmark";
import { Badge } from "@/components/ui/badge";

export function TimingTable({ result }: { result: BenchmarkResult }) {
  const ranked = rankResults(result.results);
  return <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-[11px]" aria-label="Benchmark timing results"><thead className="border-y border-white/[.07] text-[9px] uppercase tracking-wider text-zinc-600"><tr>{["Rank","Language","Status","Median","Min","Max","Std dev","Throughput","Relative"].map((head) => <th key={head} className="px-3 py-2 font-semibold">{head}</th>)}</tr></thead><tbody className="divide-y divide-white/[.05]">{ranked.map((entry, index) => <tr key={entry.languageId}><td className="px-3 py-2.5 font-mono font-bold">P{index + 1}</td><td className="px-3 py-2.5 font-semibold" style={{ color: languageById[entry.languageId].color }}>{languageById[entry.languageId].name}</td><td className="px-3 py-2.5"><Badge className={entry.status === "completed" ? "border-emerald-400/20 text-emerald-300" : "border-amber-400/20 text-amber-300"}>{entry.status}</Badge></td><td className="px-3 py-2.5 font-mono">{formatMs(entry.medianTimeMs)}</td><td className="px-3 py-2.5 font-mono text-zinc-500">{formatMs(entry.minTimeMs)}</td><td className="px-3 py-2.5 font-mono text-zinc-500">{formatMs(entry.maxTimeMs)}</td><td className="px-3 py-2.5 font-mono text-zinc-500">{formatMs(entry.standardDeviationMs)}</td><td className="px-3 py-2.5 font-mono text-zinc-500">{entry.throughput ? formatNumber(entry.throughput) : "—"}/s</td><td className="px-3 py-2.5 font-mono font-bold text-cyan-300">{entry.relativeSpeed.toFixed(2)}×</td></tr>)}</tbody></table></div>;
}
