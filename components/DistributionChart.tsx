"use client";

import { motion, AnimatePresence } from "framer-motion";
import { TokenProb } from "@/lib/sampling";

interface DistributionChartProps {
  probs: TokenProb[];
  showNucleus: boolean;   // true when top-p is the active control
  topP: number;
}

const BAR_HEIGHT = 36;
const LABEL_WIDTH = 90;
const PCT_WIDTH = 52;
const LOGIT_WIDTH = 48;

export function DistributionChart({ probs, showNucleus, topP }: DistributionChartProps) {
  // Sort by samplingProb descending for readability.
  const sorted = [...probs].sort((a, b) => b.samplingProb - a.samplingProb);

  // When top-p mode: find cumulative threshold position as a fraction.
  // We draw a vertical amber line at topP on the cumulative axis, which maps
  // to the bar widths since bar width = samplingProb * 100%.
  // Instead, annotate the last nucleus token with a right-edge marker.
  let cumulativeSum = 0;
  const withCumulative = sorted.map((tp) => {
    const prev = cumulativeSum;
    cumulativeSum += tp.rawProb;
    return { ...tp, cumulativeAfter: cumulativeSum, cumulativeBefore: prev };
  });

  return (
    <div className="w-full">
      {/* Column headers */}
      <div
        className="flex items-center mb-2 text-xs font-mono text-slate-500 uppercase tracking-wider"
        style={{ paddingLeft: LABEL_WIDTH, paddingRight: PCT_WIDTH + LOGIT_WIDTH }}
      >
        <span className="flex-1">probability mass</span>
      </div>

      <div className="flex flex-col gap-1.5">
        <AnimatePresence mode="popLayout">
          {withCumulative.map((tp, i) => {
            const excluded = showNucleus && !tp.inNucleus;
            const isLastNucleus =
              showNucleus &&
              tp.inNucleus &&
              !withCumulative[i + 1]?.inNucleus;

            // Display probability: renormalized when in nucleus, rawProb otherwise
            const displayPct = (tp.samplingProb * 100).toFixed(1);
            const barWidth = tp.samplingProb * 100; // % of container

            return (
              <motion.div
                key={tp.token}
                layout
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 8 }}
                transition={{ layout: { type: "spring", stiffness: 300, damping: 30 }, duration: 0.18 }}
                className="flex items-center gap-2"
              >
                {/* Token label */}
                <span
                  className={`font-mono text-sm transition-colors duration-200 text-right shrink-0 ${
                    excluded ? "text-slate-600" : "text-slate-200"
                  }`}
                  style={{ width: LABEL_WIDTH }}
                >
                  {tp.token}
                </span>

                {/* Bar track */}
                <div className="relative flex-1 rounded-sm overflow-hidden bg-slate-800/60" style={{ height: BAR_HEIGHT }}>
                  {/* Filled bar */}
                  <motion.div
                    className={`absolute left-0 top-0 h-full rounded-sm transition-colors duration-300 ${
                      excluded
                        ? "bg-slate-700/40"
                        : i === 0
                        ? "bg-emerald-500/80"
                        : "bg-emerald-700/60"
                    }`}
                    style={{ width: `${barWidth}%` }}
                    animate={{ width: `${barWidth}%` }}
                    transition={{ type: "spring", stiffness: 160, damping: 22 }}
                  />

                  {/* Subtle glow on top token */}
                  {!excluded && i === 0 && (
                    <motion.div
                      className="absolute left-0 top-0 h-full rounded-sm bg-emerald-400/10"
                      style={{ width: `${barWidth}%` }}
                      animate={{ width: `${barWidth}%` }}
                      transition={{ type: "spring", stiffness: 160, damping: 22 }}
                    />
                  )}

                  {/* Nucleus cutoff marker: amber line at the right edge of the last nucleus token */}
                  {isLastNucleus && (
                    <motion.div
                      className="absolute top-0 h-full w-[2px] bg-amber-400 shadow-[0_0_6px_2px_#FBBF24] z-10"
                      style={{ left: `${barWidth}%` }}
                      animate={{ left: `${barWidth}%` }}
                      transition={{ type: "spring", stiffness: 160, damping: 22 }}
                      title={`top-p = ${topP} nucleus boundary`}
                    />
                  )}

                  {/* Excluded overlay */}
                  {excluded && (
                    <div className="absolute inset-0 bg-slate-900/50 flex items-center px-2">
                      <span className="text-xs font-mono text-slate-600">excluded</span>
                    </div>
                  )}
                </div>

                {/* Probability % */}
                <span
                  className={`font-mono text-sm tabular-nums text-right shrink-0 transition-colors duration-200 ${
                    excluded ? "text-slate-600" : i === 0 ? "text-emerald-400" : "text-slate-400"
                  }`}
                  style={{ width: PCT_WIDTH }}
                >
                  {excluded ? "—" : `${displayPct}%`}
                </span>

                {/* Raw logit */}
                <span
                  className="font-mono text-xs tabular-nums text-slate-600 text-right shrink-0"
                  style={{ width: LOGIT_WIDTH }}
                  title="raw logit"
                >
                  {tp.logit.toFixed(1)}
                </span>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Legend */}
      <div className="mt-4 flex items-center gap-4 text-xs font-mono text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-3 h-3 rounded-sm bg-emerald-500/80" />
          in nucleus
        </span>
        {showNucleus && (
          <>
            <span className="flex items-center gap-1.5">
              <span className="inline-block w-3 h-3 rounded-sm bg-slate-700/40" />
              excluded
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block w-[2px] h-3 bg-amber-400" />
              top-p boundary
            </span>
          </>
        )}
        <span className="ml-auto text-slate-600">logit →</span>
      </div>
    </div>
  );
}
