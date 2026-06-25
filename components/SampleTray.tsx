"use client";

import { motion, AnimatePresence } from "framer-motion";

interface SampleTrayProps {
  samples: string[];
  onSample: () => void;
}

export function SampleTray({ samples, onSample }: SampleTrayProps) {
  // Count occurrences for repeat display.
  const counts = samples.reduce<Record<string, number>>((acc, token) => {
    acc[token] = (acc[token] ?? 0) + 1;
    return acc;
  }, {});

  // Deduplicate but preserve first-seen order.
  const seen = new Set<string>();
  const unique = samples.filter((t) => {
    if (seen.has(t)) return false;
    seen.add(t);
    return true;
  });

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-mono text-slate-500 uppercase tracking-widest">
          sampled tokens
        </span>
        <button
          onClick={onSample}
          className="group relative px-4 py-1.5 rounded-md bg-slate-800 border border-slate-700
            text-sm font-mono text-slate-300 hover:text-slate-100
            hover:border-emerald-500/50 hover:bg-slate-700
            active:scale-95 transition-all duration-150"
        >
          <span className="relative z-10">Sample ×8</span>
        </button>
      </div>

      <div className="min-h-[44px] flex flex-wrap gap-2 items-center">
        {samples.length === 0 ? (
          <span className="text-xs font-mono text-slate-600">
            — press Sample ×8 to draw tokens —
          </span>
        ) : (
          <AnimatePresence mode="popLayout">
            {unique.map((token) => {
              const count = counts[token];
              return (
                <motion.div
                  key={token}
                  layout
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.7, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 350, damping: 25 }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-sm font-mono
                    ${count > 1
                      ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                      : "bg-slate-800 border-slate-700 text-slate-300"
                    }`}
                >
                  <span>{token}</span>
                  {count > 1 && (
                    <span className="text-xs bg-emerald-500/25 text-emerald-400 rounded-full px-1.5 py-0.5 leading-none font-bold">
                      ×{count}
                    </span>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>

      {samples.length > 0 && (
        <p className="text-[10px] font-mono text-slate-600">
          Brighter chips drew more than once. Distribution is live — re-sample anytime.
        </p>
      )}
    </div>
  );
}
