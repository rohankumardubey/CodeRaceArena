"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BarChart3, Check, ChevronDown, Info, Scale, Swords } from "lucide-react";
import { algorithms, algorithmById } from "@/data/algorithms";
import { languageById, languages, toolchainSnapshot } from "@/data/languages";
import { performanceProfiles } from "@/data/performance-profiles";
import type { LanguageDefinition, LanguageId } from "@/types/benchmark";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const defaultSelection: LanguageId[] = ["cpp", "rust", "java", "python"];

export default function ComparePage() {
  const [selectedIds, setSelectedIds] = useState<LanguageId[]>(defaultSelection);
  const [algorithmId, setAlgorithmId] = useState("quick-sort");
  const algorithm = algorithmById[algorithmId] || algorithms[0];
  const selected = selectedIds.map((id) => languageById[id]);

  const projections = useMemo(() => {
    const entries = selectedIds.map((id) => ({
      language: languageById[id],
      factor: performanceProfiles[id].factors[algorithm.workload],
    })).sort((a, b) => a.factor - b.factor);
    const best = entries[0]?.factor || 1;
    return entries.map((entry, index) => ({
      ...entry,
      rank: index + 1,
      relativeToBest: entry.factor / best,
      speedScore: (best / entry.factor) * 100,
    }));
  }, [algorithm.workload, selectedIds]);

  const toggleLanguage = (id: LanguageId) => {
    setSelectedIds((current) => {
      if (current.includes(id)) return current.length > 2 ? current.filter((value) => value !== id) : current;
      return current.length < 4 ? [...current, id] : current;
    });
  };

  const raceHref = `/?algorithm=${algorithm.id}&languages=${selectedIds.join(",")}&seed=20260717`;

  return (
    <div className="mx-auto max-w-[1560px] px-4 py-7 lg:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[.2em] text-cyan-400">Head-to-head lab</p>
          <h1 className="mt-1 text-3xl font-black tracking-[-.04em]">Compare languages</h1>
          <p className="mt-2 max-w-2xl text-xs leading-5 text-zinc-500">Select two to four languages and one algorithm. The page aligns their runtime characteristics and shows the same neutral workload factors used by the race model.</p>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <Badge className="border-cyan-300/20 bg-cyan-300/[.05] text-cyan-200">Stable toolchains · verified {toolchainSnapshot.label}</Badge>
          <Badge className="border-amber-300/20 bg-amber-300/[.05] text-amber-200"><Info className="mr-1 size-3" />Projected factors · not native measurements</Badge>
        </div>
      </header>

      <section className="mt-6 rounded-lg border border-white/[.08] bg-[#0b0d0f]/92 p-4" aria-label="Comparison setup">
        <div className="flex flex-wrap items-end gap-3">
          <label className="control-label min-w-[280px] flex-1">
            <span>Algorithm to compare</span>
            <div className="select-wrap">
              <select aria-label="Comparison algorithm" value={algorithmId} onChange={(event) => setAlgorithmId(event.target.value)}>
                {algorithms.map((item) => <option key={item.id} value={item.id}>{item.category} · {item.name}</option>)}
              </select>
              <ChevronDown />
            </div>
          </label>
          <div className="rounded-md border border-white/[.07] bg-black/20 px-4 py-2.5">
            <p className="text-[8px] font-bold uppercase tracking-[.15em] text-zinc-600">Workload profile</p>
            <p className="mt-1 text-xs font-bold capitalize text-cyan-300">{algorithm.workload}</p>
          </div>
          <Link href={raceHref}><Button className="h-10"><Swords className="size-3.5" />Race this selection<ArrowRight className="size-3.5" /></Button></Link>
        </div>

        <div className="mt-4 border-t border-white/[.06] pt-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div><p className="text-[9px] font-bold uppercase tracking-[.15em] text-zinc-500">Choose competitors</p><p className="mt-1 text-[10px] text-zinc-600">Select 2–4 languages · {selectedIds.length} selected</p></div>
            {selectedIds.length === 4 && <span className="text-[9px] font-bold uppercase tracking-wider text-amber-300/70">Maximum selected</span>}
          </div>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-8 xl:grid-cols-15">
            {languages.map((language) => {
              const active = selectedIds.includes(language.id);
              const disabled = !active && selectedIds.length >= 4;
              return (
                <button
                  key={language.id}
                  type="button"
                  onClick={() => toggleLanguage(language.id)}
                  disabled={disabled}
                  aria-pressed={active}
                  aria-label={`${active ? "Remove" : "Select"} ${language.name}`}
                  className={cn("relative min-h-14 rounded border px-2 py-2 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400", active ? "border-white/15 bg-white/[.075]" : "border-white/[.05] bg-black/20 opacity-55 hover:opacity-90", disabled && "cursor-not-allowed opacity-25")}
                >
                  <span className="mx-auto grid size-6 place-items-center rounded-sm border text-[8px] font-black" style={{ color: language.color, borderColor: `${language.color}55`, background: `${language.color}12` }}>{language.initials}</span>
                  <span className="mt-1.5 block truncate text-[9px] font-bold text-zinc-300">{language.name}</span>
                  {active && <Check className="absolute right-1 top-1 size-2.5 text-cyan-300" />}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mt-4 rounded-lg border border-white/[.08] bg-[#0b0d0f]/92 p-4" aria-label="Projected workload comparison">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><p className="text-[9px] font-bold uppercase tracking-[.17em] text-cyan-400">Projected order</p><h2 className="mt-1 text-lg font-black">{algorithm.name} · {algorithm.workload} workload</h2><p className="mt-1 text-[10px] text-zinc-600">Lower workload factor is faster. No JIT or compiler boost is applied.</p></div>
          <Badge><Scale className="mr-1 size-3" />Relative to selected leader</Badge>
        </div>
        <div className="mt-5 grid gap-3 lg:grid-cols-2">
          {projections.map((entry) => (
            <article key={entry.language.id} className="rounded-md border border-white/[.07] bg-black/20 p-3">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xl font-black italic text-zinc-700">P{entry.rank}</span>
                <span className="grid size-8 place-items-center rounded border text-[9px] font-black" style={{ color: entry.language.color, borderColor: `${entry.language.color}55`, background: `${entry.language.color}12` }}>{entry.language.initials}</span>
                <div className="min-w-0 flex-1"><h3 className="truncate text-sm font-bold">{entry.language.name}</h3><p className="text-[9px] text-zinc-600">Factor {entry.factor.toFixed(2)} · {entry.relativeToBest === 1 ? "selected baseline" : `${((entry.relativeToBest - 1) * 100).toFixed(1)}% higher`}</p></div>
                <span className="font-mono text-xs font-bold" style={{ color: entry.language.color }}>{entry.relativeToBest.toFixed(2)}×</span>
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[.05]"><div className="h-full rounded-full" style={{ width: `${entry.speedScore}%`, background: entry.language.color }} /></div>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-4 overflow-hidden rounded-lg border border-white/[.08] bg-[#0b0d0f]/92" aria-label="Side-by-side language comparison">
        <div className="border-b border-white/[.07] px-4 py-3"><p className="text-[9px] font-bold uppercase tracking-[.17em] text-zinc-600">Aligned details</p><h2 className="mt-1 text-sm font-bold">Side-by-side runtime characteristics</h2></div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] table-fixed text-left" aria-label="Selected language characteristics">
            <thead>
              <tr className="border-b border-white/[.07]">
                <th className="w-40 px-4 py-4 text-[9px] font-bold uppercase tracking-wider text-zinc-600">Characteristic</th>
                {selected.map((language) => <th key={language.id} className="px-4 py-4"><LanguageHeading language={language} /></th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[.055]">
              <ComparisonRow label="Runtime" selected={selected} value={(language) => language.runtimeCategory} />
              <ComparisonRow label="Toolchain" selected={selected} value={(language) => language.toolchain} />
              <ComparisonRow label="Typing" selected={selected} value={(language) => language.typing} />
              <ComparisonRow label="Memory" selected={selected} value={(language) => language.memory} />
              <ComparisonRow label="Execution model" selected={selected} value={(language) => language.executionModel} />
              <ComparisonRow label="Startup" selected={selected} value={(language) => language.startup} />
              <ComparisonRow label="Concurrency" selected={selected} value={(language) => language.concurrency} />
              <ComparisonRow label="Ecosystem" selected={selected} value={(language) => language.ecosystem} />
              <ComparisonRow label="Strengths" selected={selected} value={(language) => language.strengths.join(" · ")} />
              <ComparisonRow label="Common uses" selected={selected} value={(language) => language.useCases.join(" · ")} />
              <ComparisonRow label="Benchmark caveat" selected={selected} value={(language) => language.caveat} caution />
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-cyan-300/15 bg-cyan-300/[.035] p-4">
        <div><p className="text-[9px] font-bold uppercase tracking-[.17em] text-cyan-300">Ready to animate it?</p><p className="mt-1 text-xs text-zinc-400">Launch {selected.map((language) => language.name).join(" vs ")} on {algorithm.name}.</p></div>
        <Link href={raceHref}><Button><BarChart3 className="size-3.5" />Open comparison race<ArrowRight className="size-3.5" /></Button></Link>
      </section>
    </div>
  );
}

function LanguageHeading({ language }: { language: LanguageDefinition }) {
  return <div className="flex items-center gap-2"><span className="grid size-8 place-items-center rounded border text-[9px] font-black" style={{ color: language.color, borderColor: `${language.color}55`, background: `${language.color}12` }}>{language.initials}</span><div><p className="text-sm font-black text-zinc-100">{language.name}</p><p className="mt-0.5 text-[9px] font-normal text-zinc-600">{language.description}</p></div></div>;
}

function ComparisonRow({ label, selected, value, caution = false }: { label: string; selected: LanguageDefinition[]; value: (language: LanguageDefinition) => string; caution?: boolean }) {
  return <tr><th scope="row" className="px-4 py-3 text-[9px] font-bold uppercase tracking-wider text-zinc-600">{label}</th>{selected.map((language) => <td key={language.id} className={cn("px-4 py-3 text-[10px] leading-5 text-zinc-300", caution && "text-amber-100/55")}>{value(language)}</td>)}</tr>;
}
