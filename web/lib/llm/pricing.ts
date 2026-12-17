/**
 * Official Anthropic API token prices (USD per million tokens).
 * Source: https://platform.claude.com/docs/en/about-claude/pricing
 * Cross-check: https://www.anthropic.com/claude/haiku (Haiku 5.5 prompt-length split)
 *
 * Only families listed on that page are included. Unknown model ids throw
 * rather than inventing a rate. Match is by id substring so dated ids such as
 * claude-haiku-5-5 still resolve. Call sites must pass process.env.ANTHROPIC_MODEL
 * and must not hardcode a model id except as keys in MODEL_RATES.
 */

export type TokenRates = {
  inputPerMillion: number;
  outputPerMillion: number;
};

type ModelFamilyRates = {
  standard: TokenRates;
  /** When set, prompts with more than this many input tokens use `longContext`. */
  longContextAfter?: number;
  longContext?: TokenRates;
};

const HAIKU_5_5: ModelFamilyRates = {
  // Prompts up to 100,000 tokens: $0.10 input / $0.50 output per MTok
  standard: { inputPerMillion: 0.1, outputPerMillion: 0.5 },
  longContextAfter: 100_000,
  // Prompts over 100,000 tokens: $0.50 input / $2.50 output per MTok
  longContext: { inputPerMillion: 0.5, outputPerMillion: 2.5 },
};

const HAIKU_4_5: ModelFamilyRates = {
  standard: { inputPerMillion: 1, outputPerMillion: 5 },
};

/** Keyed by the ANTHROPIC_MODEL env value (and family aliases). */
const MODEL_RATES: Record<string, ModelFamilyRates> = {
  "claude-haiku-5-5": HAIKU_5_5,
  "claude-haiku-4-5": HAIKU_4_5,
};

function familyForModel(model: string): ModelFamilyRates {
  const id = model.trim().toLowerCase();
  const exact = MODEL_RATES[id];
  if (exact) return exact;

  if (id.includes("haiku-5-5") || id.includes("haiku-5.5")) return HAIKU_5_5;
  if (id.includes("haiku-4-5") || id.includes("haiku-4.5")) return HAIKU_4_5;

  throw new Error(`No official token price listed for model "${model}"`);
}

export function getTokenRates(model: string, inputTokens: number): TokenRates {
  const family = familyForModel(model);
  if (
    family.longContext &&
    family.longContextAfter !== undefined &&
    inputTokens > family.longContextAfter
  ) {
    return family.longContext;
  }
  return family.standard;
}

/** Cost USD = input_tokens * input_per_million/1e6 + output_tokens * output_per_million/1e6. */
export function calculateCostUsd(
  model: string,
  inputTokens: number,
  outputTokens: number,
): number {
  if (
    !Number.isFinite(inputTokens) ||
    !Number.isFinite(outputTokens) ||
    inputTokens < 0 ||
    outputTokens < 0
  ) {
    throw new Error("Token counts must be finite and non-negative");
  }
  const rates = getTokenRates(model, inputTokens);
  const cost =
    (inputTokens * rates.inputPerMillion) / 1_000_000 +
    (outputTokens * rates.outputPerMillion) / 1_000_000;
  return Math.round(cost * 1_000_000) / 1_000_000;
}
