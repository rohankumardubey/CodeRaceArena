"use client";

import { Check, ChevronDown, Moon, Pause, Play, RotateCcw, Save, Settings2, Share2, Sun } from "lucide-react";
import { algorithms } from "@/data/algorithms";
import { languages } from "@/data/languages";
import type { BenchmarkRequest, LanguageId } from "@/types/benchmark";
import { Button } from "@/components/ui/button";
import { cn, formatNumber } from "@/lib/utils";

type Props = {
  request: BenchmarkRequest;
  onChange: (next: BenchmarkRequest) => void;
  onStart: () => void;
  onReset: () => void;
  onReplay: () => void;
  onSave: () => void;
  onShare: () => void;
  onSettings: () => void;
  onTheme: () => void;
  lightTheme: boolean;
  running: boolean;
  paused: boolean;
  onPause: () => void;
  hasResult: boolean;
};

export function RaceControls(props: Props) {
  const algorithm = algorithms.find((item) => item.id === props.request.algorithmId) || algorithms[0];
  const update = <K extends keyof BenchmarkRequest>(key: K, value: BenchmarkRequest[K]) => props.onChange({ ...props.request, [key]: value });
  const toggleLanguage = (id: LanguageId) => update("languageIds", props.request.languageIds.includes(id) ? props.request.languageIds.filter((value) => value !== id) : [...props.request.languageIds, id]);
  return (
    <section className="rounded-lg border border-white/[.08] bg-[#0b0d0f]/92 p-3 shadow-[0_20px_60px_rgba(0,0,0,.25)]" aria-label="Race controls">
      <div className="grid gap-2 xl:grid-cols-[1.3fr_.7fr_.72fr_auto]">
        <label className="control-label"><span>Algorithm</span><div className="select-wrap"><select aria-label="Algorithm" value={props.request.algorithmId} disabled={props.running} onChange={(event) => { const next = algorithms.find((item) => item.id === event.target.value)!; props.onChange({ ...props.request, algorithmId: next.id, inputSize: next.defaultInputSize, timeoutMs: next.timeoutMs }); }}>{algorithms.map((item) => <option key={item.id} value={item.id}>{item.category} · {item.name}</option>)}</select><ChevronDown /></div></label>
        <label className="control-label"><span>Input size</span><div className="select-wrap"><select aria-label="Input size" value={props.request.inputSize} disabled={props.running} onChange={(event) => update("inputSize", Number(event.target.value))}>{algorithm.supportedInputSizes.map((size, index) => <option key={size} value={size}>{formatNumber(size)}{index === algorithm.supportedInputSizes.length - 1 ? " · 10× MAX" : ""}</option>)}</select><ChevronDown /></div></label>
        <label className="control-label"><span>Benchmark mode</span><div className="select-wrap"><select aria-label="Benchmark mode" value={props.request.mode} disabled={props.running} onChange={(event) => update("mode", event.target.value as BenchmarkRequest["mode"])}><option value="simulation">Demo simulation</option><option value="real">Real backend (mock)</option></select><ChevronDown /></div></label>
        <div className="flex items-end gap-2">
          <Button onClick={props.onStart} disabled={props.running || !props.request.languageIds.length} className="min-w-28 flex-1"><Play className="size-3.5 fill-current" />Start race</Button>
          {props.running && <Button variant="outline" size="icon" onClick={props.onPause} aria-label={props.paused ? "Resume race animation" : "Pause race animation"}>{props.paused ? <Play className="size-4" /> : <Pause className="size-4" />}</Button>}
          <Button variant="secondary" size="icon" onClick={props.onReset} aria-label="Reset race"><RotateCcw className="size-4" /></Button>
          <Button variant="secondary" size="icon" onClick={props.onSettings} aria-label="Open race settings"><Settings2 className="size-4" /></Button>
          <Button variant="ghost" size="icon" onClick={props.onTheme} aria-label="Toggle theme">{props.lightTheme ? <Moon className="size-4" /> : <Sun className="size-4" />}</Button>
        </div>
      </div>
      <details className="group mt-3 border-t border-white/[.06] pt-3">
        <summary className="flex cursor-pointer list-none items-center justify-between text-[10px] font-bold uppercase tracking-[.16em] text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"><span>Starting grid · {props.request.languageIds.length} of {languages.length} selected</span><ChevronDown className="size-3 transition-transform group-open:rotate-180" /></summary>
        <div className="mt-3 grid grid-cols-3 gap-1.5 sm:grid-cols-5 lg:grid-cols-8 xl:grid-cols-15">
          {languages.map((language) => { const active = props.request.languageIds.includes(language.id); return <button key={language.id} onClick={() => toggleLanguage(language.id)} disabled={props.running} aria-pressed={active} className={cn("relative flex min-h-12 flex-col items-center justify-center rounded border px-1 py-1.5 text-[9px] font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400", active ? "border-white/15 bg-white/[.07] text-zinc-200" : "border-white/[.05] bg-black/20 text-zinc-600 hover:text-zinc-400")}><span className="mb-1 text-[10px]" style={{ color: active ? language.color : undefined }}>{language.initials}</span>{language.name}{active && <Check className="absolute right-1 top-1 size-2.5 text-cyan-300" />}</button>; })}
        </div>
        <div className="mt-2 flex flex-wrap gap-2"><Button size="sm" variant="ghost" onClick={() => update("languageIds", languages.map((language) => language.id))}>Select all</Button><Button size="sm" variant="ghost" onClick={() => update("languageIds", [])}>Clear field</Button>{props.hasResult && <><Button size="sm" variant="ghost" onClick={props.onReplay}><RotateCcw className="size-3" />Replay</Button><Button size="sm" variant="ghost" onClick={props.onSave}><Save className="size-3" />Save</Button><Button size="sm" variant="ghost" onClick={props.onShare}><Share2 className="size-3" />Copy race link</Button></>}</div>
      </details>
    </section>
  );
}
