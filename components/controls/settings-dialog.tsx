"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { BenchmarkRequest } from "@/types/benchmark";
import { Button } from "@/components/ui/button";

export function SettingsDialog({ open, onOpenChange, request, onChange }: { open: boolean; onOpenChange: (value: boolean) => void; request: BenchmarkRequest; onChange: (request: BenchmarkRequest) => void }) {
  const update = <K extends keyof BenchmarkRequest>(key: K, value: BenchmarkRequest[K]) => onChange({ ...request, [key]: value });
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[91] w-[min(92vw,540px)] -translate-x-1/2 -translate-y-1/2 rounded-lg border border-white/10 bg-[#0c0e11] p-5 shadow-2xl focus:outline-none">
          <div className="flex items-start justify-between">
            <div>
              <Dialog.Title className="text-lg font-bold">Race configuration</Dialog.Title>
              <Dialog.Description className="mt-1 text-xs text-zinc-500">Control raw execution runs, reproducibility, and safety limits.</Dialog.Description>
            </div>
            <Dialog.Close asChild><Button variant="ghost" size="icon" aria-label="Close settings"><X className="size-4" /></Button></Dialog.Close>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <NumberField label="Raw execution runs" value={request.iterations} min={1} max={100} onChange={(value) => update("iterations", value)} />
            <NumberField label="Timeout (ms)" value={request.timeoutMs} min={100} max={120000} onChange={(value) => update("timeoutMs", value)} />
            <NumberField label="Random seed" value={request.seed} min={0} max={999999999} onChange={(value) => update("seed", value)} />
            <NumberField label="Actual stress duration (ms)" value={request.stressDurationMs || 10_000} min={2_000} max={20_000} onChange={(value) => update("stressDurationMs", value)} />
            <label className="control-label sm:col-span-2">
              <span>Timing scope</span>
              <select value={request.runType} onChange={(event) => update("runType", event.target.value as "cold" | "warm")} className="h-10 rounded border border-white/10 bg-black/30 px-3 text-sm">
                <option value="warm">Raw execution only</option>
                <option value="cold">Execution + startup cost</option>
              </select>
            </label>
            <div className="rounded border border-emerald-300/15 bg-emerald-300/[.04] px-3 py-2 text-xs text-zinc-300 sm:col-span-2">
              <strong className="block text-emerald-200">Neutral runtime model</strong>
              <small className="text-zinc-600">No JIT boost, compiler bonus, or warm-up speed multiplier is applied to any language.</small>
            </div>
            <div className="flex items-center justify-between rounded border border-white/10 bg-black/20 px-3 py-2 text-xs text-zinc-300 sm:col-span-2">
              <span><strong className="block">Browser stress calibration</strong><small className="text-zinc-600">Runs the selected complex workload in a background worker before the race. Measures this browser only.</small></span>
              <span className="font-mono text-cyan-300">{((request.stressDurationMs || 10_000) / 1_000).toFixed(0)}s</span>
            </div>
            <label className="flex items-center justify-between rounded border border-white/10 bg-black/20 px-3 py-2 text-xs text-zinc-300 sm:col-span-2">
              <span><strong className="block">Network latency</strong><small className="text-zinc-600">Adds 35–60 ms simulation</small></span>
              <input type="checkbox" checked={request.networkLatency} onChange={(event) => update("networkLatency", event.target.checked)} className="size-4 accent-cyan-400" />
            </label>
          </div>
          <div className="mt-6 flex justify-end"><Dialog.Close asChild><Button>Apply settings</Button></Dialog.Close></div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function NumberField({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (value: number) => void }) {
  return <label className="control-label"><span>{label}</span><input type="number" value={value} min={min} max={max} onChange={(event) => onChange(Number(event.target.value))} className="h-10 rounded border border-white/10 bg-black/30 px-3 font-mono text-sm outline-none focus:border-cyan-400/50" /></label>;
}
