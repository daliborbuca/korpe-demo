import type { SupabaseClient } from "@supabase/supabase-js";
import { calculateCostUsd } from "./pricing";

export type LlmCallRow = {
  model: string;
  inputTokens: number;
  outputTokens: number;
  purpose: string;
};

export async function recordLlmCall(
  supabase: SupabaseClient,
  row: LlmCallRow,
): Promise<{ error: string | null }> {
  const costUsd = calculateCostUsd(row.model, row.inputTokens, row.outputTokens);
  const { error } = await supabase.from("llm_calls").insert({
    model: row.model,
    input_tokens: row.inputTokens,
    output_tokens: row.outputTokens,
    cost_usd: costUsd,
    purpose: row.purpose,
  });
  if (error) {
    return { error: "Could not record the model call." };
  }
  return { error: null };
}
