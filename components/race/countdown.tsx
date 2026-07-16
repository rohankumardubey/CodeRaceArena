"use client";

import { AnimatePresence, motion } from "framer-motion";

export function Countdown({ value }: { value: string | null }) {
  return <AnimatePresence>{value && <motion.div className="fixed inset-0 z-[80] grid place-items-center bg-black/55 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} aria-live="assertive"><motion.div key={value} initial={{ scale: .4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 1.5, opacity: 0 }} className="grid size-36 place-items-center rounded-full border border-red-500/50 bg-[#0b0c0e] text-6xl font-black italic text-white shadow-[0_0_80px_rgba(239,51,37,.35)]">{value}</motion.div></motion.div>}</AnimatePresence>;
}
