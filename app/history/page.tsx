"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Copy, Download, FileJson, Flag, History, Trash2 } from "lucide-react";
import { algorithmById } from "@/data/algorithms";
import { languageById } from "@/data/languages";
import { deleteHistory, exportFile, readHistory } from "@/lib/storage/history";
import { rankResults } from "@/lib/race-engine/normalization";
import { formatDateTime, formatMs, formatNumber } from "@/lib/utils";
import type { RaceHistoryRecord } from "@/types/benchmark";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function HistoryPage() {
  const [records, setRecords] = useState<RaceHistoryRecord[]>([]);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setRecords(readHistory()));
    return () => cancelAnimationFrame(frame);
  }, []);
  const remove = (id: string) => { deleteHistory(id); setRecords(readHistory()); };
  const exportJson = () => exportFile("code-race-arena-history.json", JSON.stringify(records, null, 2), "application/json");
  const exportCsv = () => { const rows = ["race_id,date,algorithm,input_size,mode,language,median_ms,status,relative_speed"]; records.forEach((record) => record.results.forEach((result) => rows.push([record.id, record.completedAt, record.request.algorithmId, record.request.inputSize, record.request.mode, result.languageId, result.medianTimeMs, result.status, result.relativeSpeed].join(",")))); exportFile("code-race-arena-history.csv", rows.join("\n"), "text/csv"); };
  return <div className="mx-auto max-w-[1380px] px-4 py-7 lg:px-6"><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-red-400">Local archive</p><h1 className="mt-1 text-3xl font-black tracking-[-.04em]">Race history</h1><p className="mt-2 text-xs text-zinc-500">Saved only on this device. Corrupt records are safely discarded.</p></div><div className="flex gap-2"><Button variant="secondary" onClick={exportCsv} disabled={!records.length}><Download className="size-3.5" />Export CSV</Button><Button variant="secondary" onClick={exportJson} disabled={!records.length}><FileJson className="size-3.5" />Export JSON</Button></div></div><div className="mt-6 space-y-3">{records.map((record) => { const ranked = rankResults(record.results); const winner = ranked[0]; const reopen = `/?algorithm=${record.request.algorithmId}&seed=${record.request.seed}&languages=${record.request.languageIds.join(",")}`; return <article key={record.id} className="rounded-lg border border-white/[.08] bg-[#0b0d0f]/92 p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded border border-red-400/20 bg-red-400/[.07]"><Flag className="size-4 text-red-400" /></span><div><h2 className="text-sm font-bold">{record.algorithmName || algorithmById[record.request.algorithmId]?.name}</h2><p className="mt-1 font-mono text-[9px] text-zinc-600">{formatDateTime(record.completedAt)} · seed {record.request.seed}</p></div></div><div className="flex items-center gap-2"><Badge className="border-amber-300/20 text-amber-200">{record.simulated ? "simulated" : "real"}</Badge><Link href={reopen}><Button size="sm" variant="outline"><History className="size-3" />Reopen</Button></Link><Link href={reopen}><Button size="sm" variant="secondary"><Copy className="size-3" />Duplicate</Button></Link><Button size="icon" variant="danger" onClick={() => remove(record.id)} aria-label={`Delete ${record.algorithmName} race`}><Trash2 className="size-3.5" /></Button></div></div><div className="mt-4 grid gap-2 sm:grid-cols-4"><Stat label="Winner" value={winner ? languageById[winner.languageId].name : "No finisher"} color={winner ? languageById[winner.languageId].color : undefined} /><Stat label="Winning time" value={winner ? formatMs(winner.medianTimeMs) : "—"} /><Stat label="Field" value={`${record.request.languageIds.length} languages`} /><Stat label="Configuration" value={`${formatNumber(record.request.inputSize)} input · ${record.request.iterations} runs`} /></div></article>; })}{!records.length && <div className="grid min-h-[380px] place-items-center rounded-lg border border-dashed border-white/10 bg-white/[.015] text-center"><div><History className="mx-auto size-10 text-zinc-700" /><h2 className="mt-4 text-sm font-bold text-zinc-400">No races archived yet</h2><p className="mt-1 text-xs text-zinc-600">Complete a race and it will appear here automatically.</p><Link href="/"><Button className="mt-5">Go to starting grid</Button></Link></div></div>}</div></div>;
}

function Stat({ label, value, color }: { label: string; value: string; color?: string }) { return <div className="rounded border border-white/[.06] bg-black/20 px-3 py-2"><p className="text-[8px] font-bold uppercase tracking-wider text-zinc-600">{label}</p><p className="mt-1 truncate text-[11px] font-semibold" style={{ color }}>{value}</p></div>; }
