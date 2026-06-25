"use client";

import { motion } from "framer-motion";

type ControlMode = "temperature" | "topP";

interface ControlPanelProps {
  temperature: number;
  topP: number;
  controlMode: ControlMode;
  onTemperatureChange: (v: number) => void;
  onTopPChange: (v: number) => void;
  onModeChange: (mode: ControlMode) => void;
}

function SliderRow({
  label,
  value,
  min,
  max,
  step,
  active,
  onChange,
  formatValue,
  hint,
  accentClass,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  active: boolean;
  onChange: (v: number) => void;
  formatValue: (v: number) => string;
  hint: string;
  accentClass: string;
}) {
  return (
    <div className={`transition-opacity duration-200 ${active ? "opacity-100" : "opacity-40 pointer-events-none select-none"}`}>
      <div className="flex items-baseline justify-between mb-1.5">
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm font-medium text-slate-300">{label}</span>
          {!active && (
            <span className="text-xs font-mono text-slate-600 bg-slate-800 px-1.5 py-0.5 rounded">
              pinned
            </span>
          )}
        </div>
        <span className={`font-mono text-lg font-bold tabular-nums ${active ? accentClass : "text-slate-500"}`}>
          {formatValue(value)}
        </span>
      </div>

      {/* Custom styled range input */}
      <div className="relative">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={!active}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="w-full h-1.5 appearance-none rounded-full cursor-pointer disabled:cursor-not-allowed
            bg-slate-700
            [&::-webkit-slider-thumb]:appearance-none
            [&::-webkit-slider-thumb]:w-4
            [&::-webkit-slider-thumb]:h-4
            [&::-webkit-slider-thumb]:rounded-full
            [&::-webkit-slider-thumb]:border-2
            [&::-webkit-slider-thumb]:transition-transform
            [&::-webkit-slider-thumb]:duration-100
            [&::-webkit-slider-thumb]:hover:scale-125
            [&::-webkit-slider-thumb]:border-slate-900
          "
          style={{
            // Fill left of thumb with accent color
            background: active
              ? `linear-gradient(to right, ${accentClass.includes("emerald") ? "#10b981" : "#f59e0b"} 0%, ${accentClass.includes("emerald") ? "#10b981" : "#f59e0b"} ${((value - min) / (max - min)) * 100}%, #334155 ${((value - min) / (max - min)) * 100}%, #334155 100%)`
              : "#334155",
          }}
        />
        {/* Min / max labels */}
        <div className="flex justify-between mt-1 text-[10px] font-mono text-slate-600">
          <span>{min}</span>
          <span className="text-slate-600">{hint}</span>
          <span>{max}</span>
        </div>
      </div>
    </div>
  );
}

export function ControlPanel({
  temperature,
  topP,
  controlMode,
  onTemperatureChange,
  onTopPChange,
  onModeChange,
}: ControlPanelProps) {
  return (
    <div className="flex flex-col gap-6">
      {/* Mode toggle */}
      <div>
        <p className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-3">
          active control
        </p>
        <div className="relative flex bg-slate-800 rounded-lg p-1 gap-1">
          {(["temperature", "topP"] as ControlMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => onModeChange(mode)}
              className={`relative flex-1 py-2 px-3 rounded-md text-sm font-mono font-medium transition-colors duration-150 z-10
                ${controlMode === mode ? "text-slate-900" : "text-slate-400 hover:text-slate-300"}`}
            >
              {controlMode === mode && (
                <motion.div
                  layoutId="mode-pill"
                  className={`absolute inset-0 rounded-md ${mode === "temperature" ? "bg-emerald-400" : "bg-amber-400"}`}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <span className="relative z-10">
                {mode === "temperature" ? "Temperature" : "Top-p"}
              </span>
            </button>
          ))}
        </div>

        {/* Rule reminder */}
        <p className="mt-2.5 text-[11px] font-mono text-slate-600 leading-relaxed">
          ⚠ In production LLMs: adjust temperature <em>or</em> top-p — not both.
          The inactive slider is pinned to its default.
        </p>
      </div>

      <div className="h-px bg-slate-800" />

      {/* Temperature slider */}
      <SliderRow
        label="Temperature (T)"
        value={temperature}
        min={0}
        max={2}
        step={0.05}
        active={controlMode === "temperature"}
        onChange={onTemperatureChange}
        formatValue={(v) => (v === 0 ? "0 (greedy)" : v.toFixed(2))}
        hint="divide logits by T, then softmax"
        accentClass="text-emerald-400"
      />

      {/* Top-p slider */}
      <SliderRow
        label="Top-p (nucleus)"
        value={topP}
        min={0.01}
        max={1}
        step={0.01}
        active={controlMode === "topP"}
        onChange={onTopPChange}
        formatValue={(v) => v.toFixed(2)}
        hint="keep smallest set with cumul. prob ≥ p"
        accentClass="text-amber-400"
      />

      {/* Mini explainer for whichever mode is active */}
      <div className="rounded-lg bg-slate-800/60 border border-slate-700/40 p-3 text-xs font-mono text-slate-400 leading-relaxed">
        {controlMode === "temperature" ? (
          <>
            <span className="text-emerald-400 font-semibold">Temperature</span> scales logits
            before softmax: each logit is divided by T, then exponentiated and normalized.
            T&nbsp;→&nbsp;0 collapses to greedy (one token gets all mass).
            T&nbsp;&gt;&nbsp;1 flattens the distribution across tokens.
          </>
        ) : (
          <>
            <span className="text-amber-400 font-semibold">Top-p</span> filters after softmax:
            tokens are sorted by probability, and the smallest set whose cumulative
            probability ≥ p is kept. Excluded tokens are zeroed out and the remainder
            is renormalized to sum to 1.
          </>
        )}
      </div>
    </div>
  );
}
