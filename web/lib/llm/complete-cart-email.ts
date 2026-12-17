import "server-only";
import { jsonSchemaOutputFormat } from "@anthropic-ai/sdk/helpers/json-schema";
import { createAnthropicClient } from "./client";
import { getAnthropicModel } from "./env";
import type { CartEmailPrompt } from "./cart-email-prompt";
import {
  cartEmailJsonSchema,
  parseCartEmailDraft,
  parseJsonObject,
  type CartEmailDraft,
} from "./cart-email-schema";

export type TokenUsage = {
  inputTokens: number;
  outputTokens: number;
};

export type CartEmailCompletion =
  | { ok: true; draft: CartEmailDraft; usage: TokenUsage; model: string }
  | {
      ok: false;
      error: string;
      usage: TokenUsage | null;
      model: string | null;
    };

function textFromContent(
  content: { type: string; text?: string }[],
): string {
  return content
    .filter((block) => block.type === "text")
    .map((block) => block.text ?? "")
    .join("");
}

function usageFrom(value: {
  input_tokens?: number;
  output_tokens?: number;
} | null | undefined): TokenUsage | null {
  if (!value) return null;
  const inputTokens = value.input_tokens;
  const outputTokens = value.output_tokens;
  if (
    typeof inputTokens !== "number" ||
    typeof outputTokens !== "number" ||
    !Number.isFinite(inputTokens) ||
    !Number.isFinite(outputTokens)
  ) {
    return null;
  }
  return { inputTokens, outputTokens };
}

export async function completeCartEmail(input: {
  prompt: CartEmailPrompt;
  customerLanguage: string;
}): Promise<CartEmailCompletion> {
  let model: string;
  try {
    model = getAnthropicModel();
  } catch {
    return {
      ok: false,
      error: "The model is not configured.",
      usage: null,
      model: null,
    };
  }

  let client;
  try {
    client = createAnthropicClient();
  } catch {
    return {
      ok: false,
      error: "The model is not configured.",
      usage: null,
      model,
    };
  }

  try {
    const message = await client.messages.parse({
      model,
      max_tokens: 1024,
      system: input.prompt.system,
      messages: [{ role: "user", content: input.prompt.user }],
      output_config: {
        format: jsonSchemaOutputFormat(cartEmailJsonSchema),
      },
    });

    const usage = usageFrom(message.usage) ?? {
      inputTokens: 0,
      outputTokens: 0,
    };

    let raw: unknown = message.parsed_output;
    if (raw == null) {
      try {
        raw = parseJsonObject(textFromContent(message.content));
      } catch {
        return {
          ok: false,
          error: "The model returned an invalid email draft.",
          usage,
          model,
        };
      }
    }

    const parsed = parseCartEmailDraft(raw, input.customerLanguage);
    if (!parsed.ok) {
      return { ok: false, error: parsed.error, usage, model };
    }
    return { ok: true, draft: parsed.data, usage, model };
  } catch (error) {
    const usage = usageFrom(usageFromError(error));
    return {
      ok: false,
      error: publicAnthropicError(error),
      usage,
      model,
    };
  }
}

function usageFromError(error: unknown): {
  input_tokens?: number;
  output_tokens?: number;
} | null {
  if (!error || typeof error !== "object") return null;
  const withError = error as {
    error?: { usage?: { input_tokens?: number; output_tokens?: number } };
    usage?: { input_tokens?: number; output_tokens?: number };
  };
  return withError.usage ?? withError.error?.usage ?? null;
}

function publicAnthropicError(error: unknown): string {
  if (error && typeof error === "object" && "status" in error) {
    const status = (error as { status?: number }).status;
    if (status === 401 || status === 403) {
      return "The model API key was rejected.";
    }
  }
  return "The model call failed. Try again.";
}
