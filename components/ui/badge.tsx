import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Badge({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={cn("inline-flex items-center rounded-sm border border-white/10 bg-white/[.04] px-2 py-1 text-[10px] font-bold uppercase tracking-[.14em] text-zinc-400", className)} {...props} />;
}
