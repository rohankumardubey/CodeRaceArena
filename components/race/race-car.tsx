import { cn } from "@/lib/utils";

export function RaceCar({ color, initials, moving }: { color: string; initials: string; moving: boolean }) {
  return (
    <div className={cn("race-car relative h-6 w-16 shrink-0", moving && "race-car--moving")} style={{ "--car-color": color } as React.CSSProperties} aria-hidden="true">
      <span className="absolute left-2 top-1 h-4 w-11 -skew-x-[18deg] rounded-[4px] border border-white/20 bg-[var(--car-color)] shadow-[0_0_18px_var(--car-color)]" />
      <span className="absolute left-6 top-0 h-2 w-6 -skew-x-[28deg] rounded-t bg-white/25" />
      <span className="absolute left-0 top-3 h-2 w-14 rounded-sm bg-[var(--car-color)]" />
      <span className="absolute left-0 top-[18px] size-2.5 rounded-full border-2 border-zinc-500 bg-black" />
      <span className="absolute left-11 top-[18px] size-2.5 rounded-full border-2 border-zinc-500 bg-black" />
      <span className="absolute left-[21px] top-[6px] text-[6px] font-black text-black/70">{initials}</span>
      {moving && <span className="absolute right-full top-2 h-2 w-12 bg-gradient-to-l from-white/30 to-transparent blur-sm" />}
    </div>
  );
}
