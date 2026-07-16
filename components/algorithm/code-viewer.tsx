"use client";

import * as Dialog from "@radix-ui/react-dialog";
import dynamic from "next/dynamic";
import { Code2, X } from "lucide-react";
import { useState } from "react";
import { languages } from "@/data/languages";
import { getImplementation } from "@/data/implementations";
import type { LanguageId } from "@/types/benchmark";
import { Button } from "@/components/ui/button";

const Editor = dynamic(() => import("@monaco-editor/react"), { ssr: false });

export function CodeViewer({ algorithmId }: { algorithmId: string }) {
  const [open, setOpen] = useState(false);
  const [languageId, setLanguageId] = useState<LanguageId>("rust");
  return <Dialog.Root open={open} onOpenChange={setOpen}><Dialog.Trigger asChild><Button variant="outline" size="sm"><Code2 className="size-3.5" />View implementations</Button></Dialog.Trigger><Dialog.Portal><Dialog.Overlay className="fixed inset-0 z-[90] bg-black/75 backdrop-blur-sm" /><Dialog.Content className="fixed left-1/2 top-1/2 z-[91] flex h-[min(82vh,720px)] w-[min(94vw,1020px)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-lg border border-white/10 bg-[#090b0d] shadow-2xl focus:outline-none"><div className="flex items-center justify-between border-b border-white/10 px-4 py-3"><div><Dialog.Title className="text-sm font-bold">Read-only implementation viewer</Dialog.Title><Dialog.Description className="text-[10px] text-zinc-500">Illustrative equivalent implementations. Never executed on this server.</Dialog.Description></div><Dialog.Close asChild><Button variant="ghost" size="icon" aria-label="Close code viewer"><X className="size-4" /></Button></Dialog.Close></div><div className="flex gap-1 overflow-x-auto border-b border-white/[.07] p-2">{languages.map((language) => <button key={language.id} onClick={() => setLanguageId(language.id)} className={`rounded px-2.5 py-1.5 text-[10px] font-bold ${languageId === language.id ? "bg-white/10 text-white" : "text-zinc-600 hover:text-zinc-300"}`}>{language.name}</button>)}</div><div className="min-h-0 flex-1"><Editor height="100%" theme="vs-dark" language={languageId === "python" ? "python" : languageId === "rust" ? "rust" : languageId === "csharp" ? "csharp" : languageId === "cpp" || languageId === "c" ? "cpp" : languageId} value={getImplementation(algorithmId, languageId)} options={{ readOnly: true, minimap: { enabled: false }, fontSize: 13, lineNumbersMinChars: 3, padding: { top: 18 }, scrollBeyondLastLine: false, accessibilitySupport: "on" }} /></div></Dialog.Content></Dialog.Portal></Dialog.Root>;
}
