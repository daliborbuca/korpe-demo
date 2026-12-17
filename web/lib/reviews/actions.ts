"use server";

import { revalidatePath } from "next/cache";
import { completeReviewReply } from "@/lib/llm/complete-review-reply";
import { getAnthropicModel } from "@/lib/llm/env";
import { getTokenRates } from "@/lib/llm/pricing";
import { reviewReplyPurpose } from "@/lib/llm/purpose";
import { recordLlmCall } from "@/lib/llm/record-call";
import { buildReviewReplyPrompt } from "@/lib/llm/review-reply-prompt";
import { createClient } from "@/lib/supabase/server";
import { getReviewDetail, isReviewId } from "./data";

export type ReviewActionState = {
  ok: boolean;
  error: string | null;
  category?: string;
  reply?: string;
  language?: string;
  decided?: "approved" | "rejected";
};

const idleError = (error: string): ReviewActionState => ({ ok: false, error });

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
  const reviewId = String(formData.get("reviewId") ?? "");
  if (!isReviewId(reviewId)) {
    return idleError("This review was not found.");
  }

  const auth = await requireUser();
  if (auth.error || !auth.supabase) {
    return idleError(auth.error ?? "Sign in required.");
  }

  const review = await getReviewDetail(reviewId);
  if (!review) {
    return idleError("This review was not found.");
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

  const { error } = await auth.supabase
    .from("reviews")
    .update({ category: result.draft.category })
    .eq("id", reviewId);

  if (error) {
    return idleError("Could not save the classification.");
  }

  revalidatePath("/reviews");
  revalidatePath(`/reviews/${reviewId}`);
  return {
    ok: true,
    error: null,
    category: result.draft.category,
    reply: result.draft.reply,
    language: result.draft.language,
  };
}

export async function decideReviewReply(
  _prev: ReviewActionState,
  formData: FormData,
): Promise<ReviewActionState> {
  const reviewId = String(formData.get("reviewId") ?? "");
  const decision = String(formData.get("decision") ?? "");
  if (!isReviewId(reviewId)) {
    return idleError("This review was not found.");
  }
  if (decision !== "approve" && decision !== "reject") {
    return idleError("Unknown decision.");
  }

  const auth = await requireUser();
  if (auth.error || !auth.supabase) {
    return idleError(auth.error ?? "Sign in required.");
  }

  const review = await getReviewDetail(reviewId);
  if (!review) {
    return idleError("This review was not found.");
  }

  if (decision === "reject") {
    const { error } = await auth.supabase
      .from("reviews")
      .update({ category: null })
      .eq("id", reviewId);
    if (error) {
      return idleError("Could not reject the classification.");
    }
    revalidatePath("/reviews");
    revalidatePath(`/reviews/${reviewId}`);
    return { ok: true, error: null, decided: "rejected" };
  }

  if (!review.category) {
    return idleError("Generate a reply before approving.");
  }

  revalidatePath("/reviews");
  revalidatePath(`/reviews/${reviewId}`);
  return { ok: true, error: null, decided: "approved", category: review.category };
}
