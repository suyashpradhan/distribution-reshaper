export interface TokenLogit {
  token: string;
  logit: number;
}

/**
 * Hard-coded logits for the context "The weather today is ___".
 * Chosen so the raw softmax distribution is interesting:
 *   - one clear leader ("sunny"), several mid tokens, two tail tokens.
 * These are unnormalized log-scores, exactly as a language model would output.
 */
export const TOY_LOGITS: TokenLogit[] = [
  { token: "sunny",     logit:  4.2 },
  { token: "cloudy",   logit:  3.1 },
  { token: "warm",     logit:  2.6 },
  { token: "rainy",    logit:  2.3 },
  { token: "windy",    logit:  1.4 },
  { token: "cold",     logit:  0.8 },
  { token: "fine",     logit:  0.2 },
  { token: "terrible", logit: -0.9 },
  { token: "purple",   logit: -2.1 },
];

export const CONTEXT = "The weather today is";
