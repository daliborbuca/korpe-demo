"use server";

import { revalidatePath } from "next/cache";
import { completeCartEmail } from "@/lib/llm/complete-cart-email";
import { buildCartEmailPrompt } from "@/lib/llm/cart-email-prompt";
import { getAnthropicModel } from "@/lib/llm/env";
import { getTokenRates } from "@/lib/llm/pricing";
import { cartEmailPurpose } from "@/lib/llm/purpose";
import { recordLlmCall } from "@/lib/llm/record-call";
import { formatMoney } from "@/lib/money";
import { createClient } from "@/lib/supabase/server";
import { getCartDetail, isCartId } from "./data";
import { applyDraftDecision, type DraftDecision } from "./draft-status";

export type DraftActionState = {
  ok: boolean;
  error: string | null;
  saved?: boolean;
  decided?: "approved" | "rejected";
};

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function cartPath(cartId: string): string {
  return `/carts/${cartId}`;
}

async function requireUser() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    return { supabase: null, error: "Sign in required." } as const;
  }
  return { supabase, user: data.user, error: null } as const;
}

export async function generateDraft(
  _prev: DraftActionState,
  formData: FormData,
): Promise<DraftActionState> {
  const cartId = String(formData.get("cartId") ?? "");
  if (!isCartId(cartId)) {
    return { ok: false, error: "This cart was not found." };
  }

  const auth = await requireUser();
  if (auth.error || !auth.supabase) {
    return { ok: false, error: auth.error ?? "Sign in required." };
  }

  const cart = await getCartDetail(cartId);
  if (!cart) {
    return { ok: false, error: "This cart was not found." };
  }

  try {
    getTokenRates(getAnthropicModel(), 0);
  } catch (error) {
    const message =
      error instanceof Error && error.message.includes("ANTHROPIC_MODEL")
        ? "The model is not configured."
        : "No official token price is listed for this model.";
    return { ok: false, error: message };
  }

  const prompt = buildCartEmailPrompt({
    customerName: cart.customer.name,
    language: cart.customer.language,
    items: cart.items.map((item) => ({
      productName: item.productName,
      quantity: item.quantity,
      unitPrice: formatMoney(item.unitPrice, cart.currency),
    })),
    cartTotal: formatMoney(cart.value, cart.currency),
  });

  const result = await completeCartEmail({
    prompt,
    customerLanguage: cart.customer.language,
  });

  if (result.model) {
    try {
      getTokenRates(result.model, result.usage?.inputTokens ?? 0);
    } catch {
      return {
        ok: false,
        error: "No official token price is listed for this model.",
      };
    }
  }

  if (result.usage) {
    const recorded = await recordLlmCall(auth.supabase, {
      model: result.model ?? "unknown",
      inputTokens: result.usage.inputTokens,
      outputTokens: result.usage.outputTokens,
      purpose: cartEmailPurpose(cartId, !result.ok),
    });
    if (recorded.error && result.ok) {
      return { ok: false, error: recorded.error };
    }
  }

  if (!result.ok) {
    return { ok: false, error: result.error };
  }

  const { error } = await auth.supabase.from("email_drafts").insert({
    cart_id: cartId,
    subject: result.draft.subject,
    body: result.draft.body,
    language: result.draft.language,
    status: "draft",
  });

  if (error) {
    return { ok: false, error: "Could not save the email draft." };
  }

  revalidatePath(cartPath(cartId));
  return { ok: true, error: null };
}

export async function saveDraft(
  _prev: DraftActionState,
  formData: FormData,
): Promise<DraftActionState> {
  const draftId = String(formData.get("draftId") ?? "");
  const subject = String(formData.get("subject") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();

  if (!UUID_RE.test(draftId)) {
    return { ok: false, error: "This draft was not found." };
  }
  if (!subject || !body) {
    return { ok: false, error: "Subject and body cannot be empty." };
  }

  const auth = await requireUser();
  if (auth.error || !auth.supabase) {
    return { ok: false, error: auth.error ?? "Sign in required." };
  }

  const { data: draft, error: loadError } = await auth.supabase
    .from("email_drafts")
    .select("id, cart_id, status")
    .eq("id", draftId)
    .maybeSingle();

  if (loadError || !draft) {
    return { ok: false, error: "This draft was not found." };
  }
  if (draft.status !== "draft") {
    return { ok: false, error: "Only a draft can be edited." };
  }

  const { error } = await auth.supabase
    .from("email_drafts")
    .update({ subject, body })
    .eq("id", draftId)
    .eq("status", "draft");

  if (error) {
    return { ok: false, error: "Could not save the email draft." };
  }

  revalidatePath(cartPath(draft.cart_id));
  return { ok: true, error: null, saved: true };
}

export async function decideDraft(
  _prev: DraftActionState,
  formData: FormData,
): Promise<DraftActionState> {
  const draftId = String(formData.get("draftId") ?? "");
  const decision = String(formData.get("decision") ?? "");
  if (!UUID_RE.test(draftId)) {
    return { ok: false, error: "This draft was not found." };
  }
  if (decision !== "approve" && decision !== "reject") {
    return { ok: false, error: "Unknown decision." };
  }

  const auth = await requireUser();
  if (auth.error || !auth.supabase) {
    return { ok: false, error: auth.error ?? "Sign in required." };
  }

  const { data: draft, error: loadError } = await auth.supabase
    .from("email_drafts")
    .select("id, cart_id, status")
    .eq("id", draftId)
    .maybeSingle();

  if (loadError || !draft) {
    return { ok: false, error: "This draft was not found." };
  }

  const { data: cart, error: cartLoadError } = await auth.supabase
    .from("carts")
    .select("status")
    .eq("id", draft.cart_id)
    .maybeSingle();

  if (cartLoadError || !cart) {
    return { ok: false, error: "This cart was not found." };
  }
  const cartStatus = cart.status;

  const next = applyDraftDecision(
    { draftStatus: draft.status, cartStatus },
    decision as DraftDecision,
  );
  if (!next.ok) {
    return { ok: false, error: next.error };
  }

  const draftUpdate = next.setApprovedMeta
    ? {
        status: next.draftStatus,
        approved_at: new Date().toISOString(),
        approved_by: auth.user.id,
      }
    : { status: next.draftStatus };

  const { error: draftError } = await auth.supabase
    .from("email_drafts")
    .update(draftUpdate)
    .eq("id", draftId)
    .eq("status", "draft");

  if (draftError) {
    return { ok: false, error: "Could not update the draft." };
  }

  if (next.cartStatus === "contacted" && cartStatus !== "contacted") {
    const { error: cartError } = await auth.supabase
      .from("carts")
      .update({ status: "contacted" })
      .eq("id", draft.cart_id);

    if (cartError) {
      return { ok: false, error: "The draft was updated but the cart status was not." };
    }
  }

  revalidatePath(cartPath(draft.cart_id));
  revalidatePath("/carts");
  return { ok: true, error: null, decided: next.draftStatus };
}
