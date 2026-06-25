"use client";

import { motion } from "framer-motion";

interface StatsReadoutProps {
  entropy: number;
  nucleusSize: number;
  totalTokens: number;
  controlMode: "temperature" | "topP";
  topProb: number;   // probability of the highest-prob token (post renorm)
}

function Gauge({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div className="h-1 bg-slate-800 rounded-full overflow-hidden w-full">
      <motion.div
        className={`h-full rounded-full ${color}`}
        animate={{ width: `${pct}%` }}
        transition={{ type: "spring", stiffness: 200, damping: 25 }}
      />
    </div>
  );
}

export function StatsReadout({
  entropy,
  nucleusSize,
  totalTokens,
  controlMode,
  topProb,
}: StatsReadoutProps) {
  // Max theoretical entropy for this vocab: ln(N)
  const maxEntropy = Math.log(totalTokens);
  // Sharpness = 1 - (entropy / maxEntropy), so 1 = perfectly sharp, 0 = uniform.
  const sharpness = 1 - entropy / maxEntropy;

  const sharpLabel =
    sharpness > 0.85
      ? "very sharp"
      : sharpness > 0.6
      ? "sharp"
      : sharpness > 0.35
      ? "moderate"
      : "flat";

  return (
    <div className="grid grid-cols-3 gap-4">
      {/* Entropy */}
      <div className="bg-slate-800/60 rounded-lg border border-slate-700/40 p-3 flex flex-col gap-2">
        <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">
          entropy (nats)
        </span>
        <span className="font-mono text-xl font-bold text-slate-200 tabular-nums">
          {entropy.toFixed(3)}
        </span>
        <Gauge value={entropy} max={maxEntropy} color="bg-sky-500" />
        <span className="text-[10px] font-mono text-slate-500">
          lower = sharper · max {maxEntropy.toFixed(2)}
        </span>
      </div>

      {/* Sharpness */}
      <div className="bg-slate-800/60 rounded-lg border border-slate-700/40 p-3 flex flex-col gap-2">
        <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">
          sharpness
        </span>
        <span className="font-mono text-xl font-bold text-emerald-400 tabular-nums">
          {(sharpness * 100).toFixed(1)}%
        </span>
        <Gauge value={sharpness} max={1} color="bg-emerald-500" />
        <span className="text-[10px] font-mono text-slate-500">
          {sharpLabel} · top token {(topProb * 100).toFixed(1)}%
        </span>
      </div>

      {/* Nucleus size */}
      <div className={`bg-slate-800/60 rounded-lg border p-3 flex flex-col gap-2 transition-colors duration-300
        ${controlMode === "topP" ? "border-amber-500/30" : "border-slate-700/40"}`}>
        <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">
          nucleus size
        </span>
        <span className={`font-mono text-xl font-bold tabular-nums transition-colors duration-300
          ${controlMode === "topP" ? "text-amber-400" : "text-slate-200"}`}>
          {nucleusSize} <span className="text-sm text-slate-500">/ {totalTokens}</span>
        </span>
        <Gauge
          value={nucleusSize}
          max={totalTokens}
          color={controlMode === "topP" ? "bg-amber-500" : "bg-slate-600"}
        />
        <span className="text-[10px] font-mono text-slate-500">
          tokens kept by top-p
        </span>
      </div>
    </div>
  );
}
