import { z } from "zod";
import { DRAFT_LANGUAGES, isDraftLanguage } from "./languages";

export const REVIEW_CATEGORIES = ["praise", "complaint", "question"] as const;
export type ReviewCategory = (typeof REVIEW_CATEGORIES)[number];

export const reviewReplySchema = z.object({
  category: z.enum(REVIEW_CATEGORIES),
  reply: z.string().trim().min(1).max(8000),
  language: z.enum(DRAFT_LANGUAGES),
});

export type ReviewReplyDraft = z.infer<typeof reviewReplySchema>;

export const reviewReplyJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: ["category", "reply", "language"],
  properties: {
    category: {
      type: "string",
      enum: [...REVIEW_CATEGORIES],
      description: "praise, complaint, or question",
    },
    reply: {
      type: "string",
      description: "Short public reply in the review language",
    },
    language: {
      type: "string",
      enum: [...DRAFT_LANGUAGES],
      description: "ISO 639-1 code; must match the review",
    },
  },
} as const;

export type ReviewReplyParseResult =
  | { ok: true; data: ReviewReplyDraft }
  | { ok: false; error: string };

export function parseReviewReply(
  value: unknown,
  reviewLanguage: string,
): ReviewReplyParseResult {
  const parsed = reviewReplySchema.safeParse(value);
  if (!parsed.success) {
    return { ok: false, error: "The model returned an invalid review reply." };
  }
  if (!isDraftLanguage(reviewLanguage)) {
    return { ok: false, error: "The review has an unsupported language." };
  }
  if (parsed.data.language !== reviewLanguage) {
    return {
      ok: false,
      error: "The reply language does not match the review language.",
    };
  }
  return { ok: true, data: parsed.data };
}
