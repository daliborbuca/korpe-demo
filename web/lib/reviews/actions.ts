"use server";

import { revalidatePath } from "next/cache";
import { completeReviewReply } from "@/lib/llm/complete-review-reply";
import { getAnthropicModel } from "@/lib/llm/env";
import { getTokenRates } from "@/lib/llm/pricing";
import { reviewReplyPurpose } from "@/lib/llm/purpose";
import { recordLlmCall } from "@/lib/llm/record-call";
import { buildReviewReplyPrompt } from "@/lib/llm/review-reply-prompt";
import { createClient } from "@/lib/supabase/server";
import { updateHit } from "@/lib/update-hit";
import { getReviewDetail } from "./data";
import {
  applyReviewReplyDecision,
  canGenerateReviewReply,
  parseDecideReviewReplyInput,
  parseReviewIdInput,
  parseSaveReviewReplyInput,
} from "./reply-status";

export type ReviewActionState = {
  ok: boolean;
  error: string | null;
  category?: string;
  saved?: boolean;
  decided?: "approved" | "rejected";
};

const idleError = (error: string): ReviewActionState => ({ ok: false, error });

function reviewPaths(reviewId: string) {
  return ["/reviews", `/reviews/${reviewId}`] as const;
}

async function requireUser() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    return { supabase: null, error: "Sign in required." } as const;
  }
  return { supabase, user: data.user, error: null } as const;
}

export async function generateReviewReply(
  _prev: ReviewActionState,
  formData: FormData,
): Promise<ReviewActionState> {
  const parsedId = parseReviewIdInput(formData);
  if (!parsedId.ok) {
    return idleError(parsedId.error);
  }
  const reviewId = parsedId.data.reviewId;

  const auth = await requireUser();
  if (auth.error || !auth.supabase) {
    return idleError(auth.error ?? "Sign in required.");
  }

  const review = await getReviewDetail(reviewId);
  if (!review) {
    return idleError("This review was not found.");
  }
  if (!canGenerateReviewReply(review.replyStatus)) {
    return idleError("An approved reply cannot be replaced.");
  }

  try {
    getTokenRates(getAnthropicModel(), 0);
  } catch (error) {
    const message =
      error instanceof Error && error.message.includes("ANTHROPIC_MODEL")
        ? "The model is not configured."
        : "No official token price is listed for this model.";
    return idleError(message);
  }

  const prompt = buildReviewReplyPrompt({
    language: review.language,
    rating: review.rating,
    body: review.body,
    productName: review.productName,
  });

  const result = await completeReviewReply({
    system: prompt.system,
    user: prompt.user,
    reviewLanguage: review.language,
  });

  if (result.usage) {
    await recordLlmCall(auth.supabase, {
      model: result.model ?? "unknown",
      inputTokens: result.usage.inputTokens,
      outputTokens: result.usage.outputTokens,
      purpose: reviewReplyPurpose(reviewId, !result.ok),
    });
  }

  if (!result.ok) {
    return idleError(result.error);
  }

  const { data, error } = await auth.supabase
    .from("reviews")
    .update({
      category: result.draft.category,
      reply_body: result.draft.reply,
      reply_status: "draft",
      reply_approved_at: null,
      reply_approved_by: null,
    })
    .eq("id", reviewId)
    .or("reply_status.is.null,reply_status.eq.draft,reply_status.eq.rejected")
    .select("id");

  if (error) {
    return idleError("Could not save the reply draft.");
  }
  if (!updateHit(data)) {
    return idleError("An approved reply cannot be replaced.");
  }

  for (const path of reviewPaths(reviewId)) revalidatePath(path);
  return {
    ok: true,
    error: null,
    category: result.draft.category,
  };
}

export async function saveReviewReply(
  _prev: ReviewActionState,
  formData: FormData,
): Promise<ReviewActionState> {
  const parsed = parseSaveReviewReplyInput(formData);
  if (!parsed.ok) {
    return idleError(parsed.error);
  }

  const auth = await requireUser();
  if (auth.error || !auth.supabase) {
    return idleError(auth.error ?? "Sign in required.");
  }

  const review = await getReviewDetail(parsed.data.reviewId);
  if (!review) {
    return idleError("This review was not found.");
  }
  if (review.replyStatus !== "draft") {
    return idleError("Only a draft can be edited.");
  }

  const { data, error } = await auth.supabase
    .from("reviews")
    .update({ reply_body: parsed.data.body })
    .eq("id", parsed.data.reviewId)
    .eq("reply_status", "draft")
    .select("id");

  if (error || !updateHit(data)) {
    return idleError("Could not save the reply draft.");
  }

  for (const path of reviewPaths(parsed.data.reviewId)) revalidatePath(path);
  return { ok: true, error: null, saved: true };
}

export async function decideReviewReply(
  _prev: ReviewActionState,
  formData: FormData,
): Promise<ReviewActionState> {
  const parsed = parseDecideReviewReplyInput(formData);
  if (!parsed.ok) {
    return idleError(parsed.error);
  }

  const auth = await requireUser();
  if (auth.error || !auth.supabase) {
    return idleError(auth.error ?? "Sign in required.");
  }

  const review = await getReviewDetail(parsed.data.reviewId);
  if (!review) {
    return idleError("This review was not found.");
  }

  const next = applyReviewReplyDecision(review.replyStatus, parsed.data.decision);
  if (!next.ok) {
    return idleError(next.error);
  }

  const { data: saved, error: saveError } = await auth.supabase
    .from("reviews")
    .update({ reply_body: parsed.data.body })
    .eq("id", parsed.data.reviewId)
    .eq("reply_status", "draft")
    .select("id");

  if (saveError || !updateHit(saved)) {
    return idleError("Could not save the reply draft.");
  }

  const update = next.setApprovedMeta
    ? {
        reply_status: next.replyStatus,
        reply_approved_at: new Date().toISOString(),
        reply_approved_by: auth.user.id,
      }
    : {
        reply_status: next.replyStatus,
        reply_approved_at: null,
        reply_approved_by: null,
      };

  const { data, error } = await auth.supabase
    .from("reviews")
    .update(update)
    .eq("id", parsed.data.reviewId)
    .eq("reply_status", "draft")
    .select("id");

  if (error || !updateHit(data)) {
    return idleError("Could not update the reply.");
  }

  for (const path of reviewPaths(parsed.data.reviewId)) revalidatePath(path);
  revalidatePath("/dashboard");
  return { ok: true, error: null, decided: next.replyStatus };
}

export async function approveReviewReply(
  prev: ReviewActionState,
  formData: FormData,
): Promise<ReviewActionState> {
  formData.set("decision", "approve");
  return decideReviewReply(prev, formData);
}

export async function rejectReviewReply(
  prev: ReviewActionState,
  formData: FormData,
): Promise<ReviewActionState> {
  formData.set("decision", "reject");
  return decideReviewReply(prev, formData);
}
