# Distribution Reshaper

An interactive visualization tool for understanding how **temperature** and **top-p** parameters reshape an LLM's next-token probability distribution.

## Overview

Distribution Reshaper helps you develop intuition for how decoding parameters affect LLM outputs. By visualizing probability distributions and their transformations in real-time, you can see exactly how temperature scaling and nucleus sampling alter which tokens are likely to be sampled.

### Key Features

- **Interactive Temperature Control**: Adjust temperature (0 to 2+) and see how it scales logits and reshapes the distribution
- **Nucleus Sampling (Top-p)**: Apply top-p filtering to filter out low-probability tokens
- **Live Distribution Chart**: Real-time visualization of token probabilities with color-coded filtering regions
- **Entropy Metrics**: Track Shannon entropy and effective vocabulary size as you adjust parameters
- **Token Sampling**: Draw sample tokens from the distribution and see which ones get selected
- **100% Client-Side**: No API calls—all computation happens in your browser

## How It Works

### Temperature

Temperature controls the "flatness" of the distribution:

- **T = 1.0**: Original distribution (unchanged)
- **T < 1.0**: Sharper distribution (more confident, greedy as T→0)
- **T > 1.0**: Flatter distribution (more diverse, more randomness)

The math: `logit'_i = logit_i / T` → apply softmax to get new probabilities

### Top-p (Nucleus Sampling)

Top-p filters the distribution to keep only the most likely tokens:

1. Sort tokens by probability (descending)
2. Find the smallest set where cumulative probability ≥ p
3. Zero out all other tokens and renormalize

This lets you cap diversity while maintaining the relative probabilities of likely tokens.

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
npm install
```

### Development

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm start
```

## Project Structure

```
app/
  ├── layout.tsx          # Root layout
  ├── page.tsx            # Home page
  └── globals.css         # Global styles

components/
  ├── ReshaperStudio.tsx  # Main app container
  ├── ControlPanel.tsx    # Temperature/top-p sliders
  ├── DistributionChart.tsx # Probability distribution visualization
  ├── StatsReadout.tsx    # Entropy and metrics display
  ├── SampleTray.tsx      # Token sampling interface
  └── ContextLine.tsx     # Context display

lib/
  ├── toyLogits.ts        # Sample token data (9 tokens with logits)
  └── sampling.ts         # Distribution math (softmax, nucleus sampling, entropy)
```

## Technologies

- **Next.js 16** - React framework
- **React 19** - UI library
- **Tailwind CSS v4** - Styling
- **TypeScript** - Type safety
- **Framer Motion** - Smooth animations

## Understanding the Metrics

### Entropy

A measure of distribution "uncertainty":

- **Low entropy**: Distribution is concentrated on a few tokens (less diverse)
- **High entropy**: Distribution is spread across many tokens (more diverse)
- **Formula**: H = -Σ p_i · log₂(p_i)

### Nucleus Size

The effective number of tokens included after top-p filtering.

### Max Probability

The highest probability assigned to any single token. Lower values = more uncertainty.

## Extending the App

Want to experiment with different tokens or logits?

1. Edit `lib/toyLogits.ts` to change the sample context and token logits
2. Modify the sliders in `components/ControlPanel.tsx` for different parameter ranges
3. Add custom distributions or decoding strategies to `lib/sampling.ts`

## Learning Resources

- [Understanding Temperature in LLMs](https://huggingface.co/blog/how-to-generate)
- [Top-p (Nucleus) Sampling Explained](https://huggingface.co/docs/transformers/generation_strategies#with-transformers)
- [Softmax and Temperature](https://huggingface.co/docs/transformers/model_doc/gpt2#transformers.GPT2LMHeadModel.forward.temperature)

## License

MIT

## Author

Created as an interactive learning tool for understanding LLM decoding parameters.
