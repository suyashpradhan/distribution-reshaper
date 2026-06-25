import { TokenLogit } from "./toyLogits";

export interface TokenProb {
  token: string;
  logit: number;
  rawProb: number;       // softmax(logits / T) before top-p
  samplingProb: number;  // renormalized post-top-p probability (used for sampling/display)
  inNucleus: boolean;    // whether this token survives top-p filtering
}

export interface SamplingResult {
  probs: TokenProb[];
  entropy: number;       // entropy of the sampling distribution (nats)
  nucleusSize: number;   // count of tokens in the nucleus
}

/** Numerically stable softmax over an array of values. */
function softmax(values: number[]): number[] {
  const max = Math.max(...values);
  const exps = values.map((v) => Math.exp(v - max)); // subtract max for stability
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}

/**
 * Apply temperature scaling to raw logits.
 * T < 1  → logits spread further apart → distribution sharpens.
 * T > 1  → logits pulled toward zero  → distribution flattens.
 * T → 0  → special case: put all probability mass on the argmax token (greedy).
 */
function applyTemperature(logits: number[], temperature: number): number[] {
  if (temperature <= 0) {
    // Greedy: all mass on the highest-logit token.
    const maxIdx = logits.indexOf(Math.max(...logits));
    return logits.map((_, i) => (i === maxIdx ? 1e9 : -1e9));
  }
  return logits.map((l) => l / temperature);
}

/**
 * Top-p (nucleus) sampling filter.
 * Given probabilities sorted descending, find the smallest prefix whose
 * cumulative probability >= p, zero out all other tokens, and renormalize.
 *
 * With p = 1.0 every token survives (no filtering).
 */
function topPFilter(
  tokens: string[],
  probs: number[],
  p: number
): { inNucleus: boolean[]; renormalized: number[] } {
  // Build a sorted index by probability descending.
  const sorted = probs
    .map((prob, idx) => ({ prob, idx }))
    .sort((a, b) => b.prob - a.prob);

  const inNucleus = new Array<boolean>(probs.length).fill(false);
  let cumulative = 0;

  for (const { prob, idx } of sorted) {
    inNucleus[idx] = true;
    cumulative += prob;
    if (cumulative >= p) break; // nucleus is complete
  }

  // Renormalize the kept tokens so they sum to 1.
  const keptSum = probs.reduce((acc, prob, i) => acc + (inNucleus[i] ? prob : 0), 0);
  const renormalized = probs.map((prob, i) =>
    inNucleus[i] ? prob / keptSum : 0
  );

  return { inNucleus, renormalized };
}

/** Shannon entropy in nats: H = -Σ p_i · ln(p_i). Lower = sharper. */
function entropy(probs: number[]): number {
  return probs.reduce((acc, p) => {
    if (p <= 0) return acc;
    return acc - p * Math.log(p);
  }, 0);
}

/**
 * Full sampling pipeline:
 *   1. Scale logits by temperature.
 *   2. Softmax → rawProb.
 *   3. Top-p filter → samplingProb (renormalized within nucleus).
 */
export function computeDistribution(
  logits: TokenLogit[],
  temperature: number,
  topP: number
): SamplingResult {
  const scaledLogits = applyTemperature(
    logits.map((t) => t.logit),
    temperature
  );

  const rawProbs = softmax(scaledLogits);

  const { inNucleus, renormalized } = topPFilter(
    logits.map((t) => t.token),
    rawProbs,
    topP
  );

  const probs: TokenProb[] = logits.map((t, i) => ({
    token: t.token,
    logit: t.logit,
    rawProb: rawProbs[i],
    samplingProb: renormalized[i],
    inNucleus: inNucleus[i],
  }));

  return {
    probs,
    entropy: entropy(renormalized),
    nucleusSize: inNucleus.filter(Boolean).length,
  };
}

/**
 * Draw one token from a categorical distribution using weighted random selection.
 * Expects probs to sum to ~1 (post-renormalization).
 */
function sampleOne(probs: TokenProb[]): string {
  let r = Math.random();
  for (const tp of probs) {
    r -= tp.samplingProb;
    if (r <= 0) return tp.token;
  }
  // Floating-point safety: return the last token with non-zero prob.
  const last = [...probs].reverse().find((tp) => tp.samplingProb > 0);
  return last?.token ?? probs[0].token;
}

/** Draw n tokens independently from the current sampling distribution. */
export function drawSamples(result: SamplingResult, n: number): string[] {
  return Array.from({ length: n }, () => sampleOne(result.probs));
}
