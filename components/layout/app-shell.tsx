"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, BarChart3, BookOpenText, Braces, Flag, GitCompareArrows, History, Menu, ShieldCheck, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

const links = [
  { href: "/", label: "Race", icon: Flag },
  { href: "/compare", label: "Compare", icon: GitCompareArrows },
  { href: "/history", label: "History", icon: History },
  { href: "/methodology", label: "Methodology", icon: ShieldCheck },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="min-h-screen bg-[#070809] text-zinc-100 selection:bg-cyan-300 selection:text-black">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-white focus:px-4 focus:py-2 focus:text-black">Skip to content</a>
      <div className="telemetry-grid fixed inset-0 pointer-events-none" aria-hidden="true" />
      <header className="sticky top-0 z-50 border-b border-white/[.07] bg-[#090a0c]/90 backdrop-blur-xl">
        <div className="flex h-14 items-center gap-3 px-4 lg:px-6">
          <Link href="/" className="group flex min-w-0 items-center gap-3 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400">
            <span className="relative grid size-8 shrink-0 place-items-center overflow-hidden rounded-sm bg-[#ef3325] text-white shadow-[0_0_24px_rgba(239,51,37,.3)]">
              <Braces className="size-5" strokeWidth={2.7} />
              <span className="absolute bottom-0 right-0 h-1.5 w-3 bg-white/80 -skew-x-12" />
            </span>
            <span className="truncate text-sm font-black uppercase tracking-[.16em]">Code Race <span className="text-zinc-500">Arena</span></span>
            <Badge className="hidden border-cyan-400/20 bg-cyan-400/[.06] text-cyan-300 xl:inline-flex">v1.0 lab</Badge>
          </Link>
          <nav className="ml-auto hidden items-center gap-1 md:flex" aria-label="Primary navigation">
            {links.map(({ href, label, icon: Icon }) => {
              const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
              return <Link key={href} href={href} className={cn("flex h-8 items-center gap-2 rounded-md px-3 text-xs font-semibold transition-colors", active ? "bg-white/[.09] text-white" : "text-zinc-500 hover:bg-white/[.05] hover:text-zinc-200")}><Icon className="size-3.5" />{label}</Link>;
            })}
          </nav>
          <button className="ml-auto grid size-9 place-items-center rounded-md border border-white/10 md:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen ? <X className="size-4" /> : <Menu className="size-4" />}</button>
        </div>
        {menuOpen && <nav className="grid gap-1 border-t border-white/10 p-3 md:hidden" aria-label="Mobile navigation">{links.map(({ href, label, icon: Icon }) => <Link key={href} href={href} onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-zinc-300"><Icon className="size-4" />{label}</Link>)}</nav>}
      </header>
      <div className="border-b border-amber-300/10 bg-amber-300/[.035] px-4 py-2 text-center text-[10px] font-semibold uppercase tracking-[.13em] text-amber-200/70"><Activity className="mr-2 inline size-3" />Real browser calibration · language standings are simulated</div>
      <main id="main-content" className="relative z-10">{children}</main>
      <footer className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/[.06] px-5 py-5 text-[11px] text-zinc-600">
        <span>Code Race Arena · Measured browser stress + reproducible race projections</span>
        <span className="flex items-center gap-4"><Link href="/methodology" className="hover:text-zinc-300"><BookOpenText className="mr-1 inline size-3" />Methodology</Link><span><BarChart3 className="mr-1 inline size-3" />15 runtimes · 18 challenges</span></span>
      </footer>
    </div>
  );
}
