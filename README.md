# LLM Writing Benchmark

A browser-based benchmark for evaluating how well LLMs detect writing errors — spelling, grammar, punctuation, style, and tone.

Runs 24 curated test scenarios (from blog articles to legal documents to creative writing) against multiple models in parallel and measures:

- **Accuracy** — precision, recall, F1 against known error annotations
- **Speed** — per-request API latency and time-to-first-issue
- **Cost** — token usage tracked per model with configurable pricing
- **LLM-as-Judge** — optional GPT-5.2 evaluation of detected issues

## Supported Models

| Provider | Models |
|----------|--------|
| OpenAI | GPT-5 Mini, GPT-5 Nano |
| Google | Gemini 2.5 Flash Lite, Gemini 3 Flash |
| AWS Bedrock | Amazon Nova Micro |

Add or remove models by editing the `MODEL_CONFIGS` array in `src/pages/RealtimeCheckBenchmark.tsx`.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## API Keys

Keys are entered directly in the benchmark UI and stored in `localStorage` — nothing is committed to disk or sent anywhere except the respective API endpoints.

| Key | localStorage key |
|-----|-----------------|
| Google Gemini | `benchmark_gemini_key` |
| OpenAI | `benchmark_api_key` |
| AWS Access Key ID | `benchmark_aws_access_key_id` |
| AWS Secret Access Key | `benchmark_aws_secret_access_key` |
| AWS Region | `benchmark_aws_region` |

## How It Works

1. Each scenario contains text with intentional errors and a list of expected issues
2. Text is split into paragraphs and sent to the model's API
3. The model returns detected issues in structured JSON
4. Issues are matched against expected annotations to compute precision/recall/F1
5. Optionally, a separate "judge" model evaluates whether each detection is a real issue

## Test Scenarios

24 scenarios covering:

- Blog articles, business emails, academic essays
- Creative writing, meeting notes, technical documentation
- Legal documents, medical writing
- Edge cases: perfect text (false positive test), British vs American English, non-native patterns, academic jargon, social media writing

## Build

```bash
npm run build
```

Output goes to `dist/`.
