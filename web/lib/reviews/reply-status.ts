import { z } from "zod";
import { isUuid } from "@/lib/uuid";

export const REPLY_STATUSES = ["draft", "approved", "rejected"] as const;
export type ReplyStatus = (typeof REPLY_STATUSES)[number];
export type ReplyDecision = "approve" | "reject";

export const saveReviewReplyInputSchema = z.object({
  reviewId: z.string().refine(isUuid),
  body: z.string().trim().min(1).max(8000),
});

export const decideReviewReplyInputSchema = saveReviewReplyInputSchema.extend({
  decision: z.enum(["approve", "reject"]),
});

export type SaveReviewReplyInput = z.infer<typeof saveReviewReplyInputSchema>;
export type DecideReviewReplyInput = z.infer<typeof decideReviewReplyInputSchema>;

export type ParsedInput<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export function parseReviewIdInput(
  formData: FormData,
): ParsedInput<{ reviewId: string }> {
  const parsed = z
    .object({ reviewId: z.string().refine(isUuid) })
    .safeParse({ reviewId: String(formData.get("reviewId") ?? "") });
  if (!parsed.success) {
    return { ok: false, error: "This review was not found." };
  }
  return { ok: true, data: parsed.data };
}

export function parseSaveReviewReplyInput(
  formData: FormData,
): ParsedInput<SaveReviewReplyInput> {
  const parsed = saveReviewReplyInputSchema.safeParse({
    reviewId: String(formData.get("reviewId") ?? ""),
    body: String(formData.get("body") ?? ""),
  });
  if (!parsed.success) {
    const path = parsed.error.issues[0]?.path[0];
    if (path === "reviewId") {
      return { ok: false, error: "This review was not found." };
    }
    return { ok: false, error: "Reply cannot be empty." };
  }
  return { ok: true, data: parsed.data };
}

export function parseDecideReviewReplyInput(
  formData: FormData,
): ParsedInput<DecideReviewReplyInput> {
  const parsed = decideReviewReplyInputSchema.safeParse({
    reviewId: String(formData.get("reviewId") ?? ""),
    body: String(formData.get("body") ?? ""),
    decision: String(formData.get("decision") ?? ""),
  });
  if (!parsed.success) {
    const path = parsed.error.issues[0]?.path[0];
    if (path === "decision") {
      return { ok: false, error: "Unknown decision." };
    }
    if (path === "body") {
      return { ok: false, error: "Reply cannot be empty." };
    }
    return { ok: false, error: "This review was not found." };
  }
  return { ok: true, data: parsed.data };
}

export function canGenerateReviewReply(status: string | null): boolean {
  return status !== "approved";
}

export type ReplyTransition =
  | {
      ok: true;
      replyStatus: "approved" | "rejected";
      setApprovedMeta: boolean;
    }
  | { ok: false; error: string };

export function applyReviewReplyDecision(
  replyStatus: string | null,
  decision: ReplyDecision,
): ReplyTransition {
  if (replyStatus !== "draft") {
    return { ok: false, error: "Only a draft can be approved or rejected." };
  }
  if (decision === "approve") {
    return { ok: true, replyStatus: "approved", setApprovedMeta: true };
  }
  return { ok: true, replyStatus: "rejected", setApprovedMeta: false };
}

export function replyStatusLabel(status: string | null): string {
  if (status === "draft") return "Draft";
  if (status === "approved") return "Approved";
  if (status === "rejected") return "Rejected";
  return "—";
}
