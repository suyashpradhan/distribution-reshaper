"use client";

import { useCallback, useMemo, useState } from "react";
import { TOY_LOGITS, CONTEXT } from "@/lib/toyLogits";
import { computeDistribution, drawSamples } from "@/lib/sampling";
import { ContextLine } from "./ContextLine";
import { ControlPanel } from "./ControlPanel";
import { DistributionChart } from "./DistributionChart";
import { SampleTray } from "./SampleTray";
import { StatsReadout } from "./StatsReadout";

type ControlMode = "temperature" | "topP";

const DEFAULT_TEMPERATURE = 1.0;
const DEFAULT_TOP_P = 1.0;

export function ReshaperStudio() {
  const [temperature, setTemperature] = useState<number>(DEFAULT_TEMPERATURE);
  const [topP, setTopP] = useState<number>(DEFAULT_TOP_P);
  const [controlMode, setControlMode] = useState<ControlMode>("temperature");
  const [samples, setSamples] = useState<string[]>([]);

  // When the mode switches, reset the inactive param to its default.
  const handleModeChange = useCallback((mode: ControlMode) => {
    setControlMode(mode);
    if (mode === "temperature") {
      setTopP(DEFAULT_TOP_P);      // pin top-p at 1.0 (no filtering)
    } else {
      setTemperature(DEFAULT_TEMPERATURE); // pin temperature at 1.0 (unscaled)
    }
    setSamples([]);
  }, []);

  // Effective params: whichever is not the active control stays at default.
  const effectiveTemp = controlMode === "temperature" ? temperature : DEFAULT_TEMPERATURE;
  const effectiveTopP = controlMode === "topP" ? topP : DEFAULT_TOP_P;

  // Full sampling pipeline — recomputed live on every slider move.
  const result = useMemo(
    () => computeDistribution(TOY_LOGITS, effectiveTemp, effectiveTopP),
    [effectiveTemp, effectiveTopP]
  );

  const handleSample = useCallback(() => {
    setSamples(drawSamples(result, 8));
  }, [result]);

  // Top probability for the stats display.
  const topProb = Math.max(...result.probs.map((p) => p.samplingProb));

  return (
    <div className="min-h-screen bg-[#080D1A] text-slate-200">
      {/* Header */}
      <header className="border-b border-slate-800 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="font-mono text-lg font-bold tracking-tight text-slate-100">
              Distribution Reshaper
            </h1>
            <p className="font-mono text-xs text-slate-500 mt-0.5">
              how temperature &amp; top-p reshape an LLM&rsquo;s next-token distribution
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-mono text-slate-600 uppercase tracking-widest">
              100% client-side · no API
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 flex flex-col gap-8">
        {/* Context line */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl px-5 py-4">
          <ContextLine context={CONTEXT} />
          <p className="mt-1 text-[11px] font-mono text-slate-600">
            fixed context · 9 candidate next tokens with hard-coded logits
          </p>
        </div>

        {/* Main two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-8 items-start">
          {/* Left: Controls */}
          <aside className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
            <ControlPanel
              temperature={temperature}
              topP={topP}
              controlMode={controlMode}
              onTemperatureChange={(v) => { setTemperature(v); setSamples([]); }}
              onTopPChange={(v) => { setTopP(v); setSamples([]); }}
              onModeChange={handleModeChange}
            />
          </aside>

          {/* Right: Chart + stats + sampler */}
          <div className="flex flex-col gap-6">
            {/* Distribution chart */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono text-slate-500 uppercase tracking-widest">
                  probability distribution
                </span>
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-600">
                  <span className="text-slate-700">logit</span>
                </div>
              </div>
              <DistributionChart
                probs={result.probs}
                showNucleus={controlMode === "topP"}
                topP={effectiveTopP}
              />
            </div>

            {/* Stats */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
              <span className="text-xs font-mono text-slate-500 uppercase tracking-widest block mb-4">
                distribution metrics
              </span>
              <StatsReadout
                entropy={result.entropy}
                nucleusSize={result.nucleusSize}
                totalTokens={TOY_LOGITS.length}
                controlMode={controlMode}
                topProb={topProb}
              />
            </div>

            {/* Sample tray */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
              <SampleTray samples={samples} onSample={handleSample} />
            </div>
          </div>
        </div>

        {/* Footer explainer */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono text-slate-500 leading-relaxed">
          <div className="bg-slate-900/40 border border-slate-800/60 rounded-lg p-4">
            <span className="text-emerald-500 font-semibold block mb-1">Temperature math</span>
            logit_i′ = logit_i / T → softmax(logit′) = exp(logit_i′) / Σ exp(logit_j′)<br/>
            T=1 leaves the distribution unchanged. T→0 approaches greedy decoding.
          </div>
          <div className="bg-slate-900/40 border border-slate-800/60 rounded-lg p-4">
            <span className="text-amber-500 font-semibold block mb-1">Top-p (nucleus) math</span>
            Sort tokens by p_i desc. Find smallest set S where Σ_S p_i ≥ p.<br/>
            Zero out all others, then renormalize: p̃_i = p_i / Σ_S p_j for i ∈ S.
          </div>
        </div>
      </main>
    </div>
  );
}
