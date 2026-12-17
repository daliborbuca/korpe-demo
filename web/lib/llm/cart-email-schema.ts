import { z } from "zod";
import { DRAFT_LANGUAGES, isDraftLanguage } from "./languages";

export const cartEmailDraftSchema = z.object({
  subject: z.string().trim().min(1).max(200),
  body: z.string().trim().min(1).max(8000),
  language: z.enum(DRAFT_LANGUAGES),
});

export type CartEmailDraft = z.infer<typeof cartEmailDraftSchema>;

/** JSON Schema sent to Anthropic structured outputs (`output_config.format`). */
export const cartEmailJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: ["subject", "body", "language"],
  properties: {
    subject: {
      type: "string",
      description: "Short email subject in the customer language",
    },
    body: {
      type: "string",
      description: "Short personal email body in the customer language",
    },
    language: {
      type: "string",
      enum: [...DRAFT_LANGUAGES],
      description: "ISO 639-1 code of the email language; must match the customer",
    },
  },
} as const;

export type DraftParseResult =
  | { ok: true; data: CartEmailDraft }
  | { ok: false; error: string };

export function parseCartEmailDraft(
  value: unknown,
  customerLanguage: string,
): DraftParseResult {
  const parsed = cartEmailDraftSchema.safeParse(value);
  if (!parsed.success) {
    return { ok: false, error: "The model returned an invalid email draft." };
  }
  if (!isDraftLanguage(customerLanguage)) {
    return { ok: false, error: "The cart has an unsupported customer language." };
  }
  if (parsed.data.language !== customerLanguage) {
    return {
      ok: false,
      error: "The draft language does not match the customer language.",
    };
  }
  return { ok: true, data: parsed.data };
}

export function parseJsonObject(text: string): unknown {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1));
    }
    throw new Error("The model did not return JSON.");
  }
}
