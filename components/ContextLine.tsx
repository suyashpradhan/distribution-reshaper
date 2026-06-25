"use client";

import { motion } from "framer-motion";

interface ContextLineProps {
  context: string;
}

export function ContextLine({ context }: ContextLineProps) {
  return (
    <div className="flex items-baseline gap-2">
      <span className="font-mono text-sm text-slate-400 tracking-widest uppercase select-none">
        context
      </span>
      <div className="flex items-baseline gap-0 font-mono text-lg text-slate-200">
        <span className="text-slate-300">&ldquo;{context}</span>
        <motion.span
          className="inline-block w-[2px] h-[1.1em] bg-emerald-400 ml-1 align-middle"
          animate={{ opacity: [1, 0, 1] }}
          transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }}
        />
        <span className="text-slate-300">&rdquo;</span>
      </div>
    </div>
  );
}
