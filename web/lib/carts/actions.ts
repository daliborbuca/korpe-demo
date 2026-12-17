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
import { updateHit } from "@/lib/update-hit";
import { getCartDetail, isCartId } from "./data";
import {
  applyDraftDecision,
  parseDecideDraftInput,
  parseSaveDraftInput,
} from "./draft-status";

export type DraftActionState = {
  ok: boolean;
  error: string | null;
  saved?: boolean;
  decided?: "approved" | "rejected";
};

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
  const parsed = parseSaveDraftInput(formData);
  if (!parsed.ok) {
    return { ok: false, error: parsed.error };
  }

  const auth = await requireUser();
  if (auth.error || !auth.supabase) {
    return { ok: false, error: auth.error ?? "Sign in required." };
  }

  const { data: draft, error: loadError } = await auth.supabase
    .from("email_drafts")
    .select("id, cart_id, status")
    .eq("id", parsed.data.draftId)
    .maybeSingle();

  if (loadError || !draft) {
    return { ok: false, error: "This draft was not found." };
  }
  if (draft.status !== "draft") {
    return { ok: false, error: "Only a draft can be edited." };
  }

  const { data, error } = await auth.supabase
    .from("email_drafts")
    .update({ subject: parsed.data.subject, body: parsed.data.body })
    .eq("id", parsed.data.draftId)
    .eq("status", "draft")
    .select("id");

  if (error || !updateHit(data)) {
    return { ok: false, error: "Could not save the email draft." };
  }

  revalidatePath(cartPath(draft.cart_id));
  return { ok: true, error: null, saved: true };
}

export async function decideDraft(
  _prev: DraftActionState,
  formData: FormData,
): Promise<DraftActionState> {
  const parsed = parseDecideDraftInput(formData);
  if (!parsed.ok) {
    return { ok: false, error: parsed.error };
  }

  const auth = await requireUser();
  if (auth.error || !auth.supabase) {
    return { ok: false, error: auth.error ?? "Sign in required." };
  }

  const { data: draft, error: loadError } = await auth.supabase
    .from("email_drafts")
    .select("id, cart_id, status")
    .eq("id", parsed.data.draftId)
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
    parsed.data.decision,
  );
  if (!next.ok) {
    return { ok: false, error: next.error };
  }

  const { data: saved, error: saveError } = await auth.supabase
    .from("email_drafts")
    .update({ subject: parsed.data.subject, body: parsed.data.body })
    .eq("id", parsed.data.draftId)
    .eq("status", "draft")
    .select("id");

  if (saveError || !updateHit(saved)) {
    return { ok: false, error: "Could not save the email draft." };
  }

  const draftUpdate = next.setApprovedMeta
    ? {
        status: next.draftStatus,
        approved_at: new Date().toISOString(),
        approved_by: auth.user.id,
      }
    : { status: next.draftStatus };

  const { data, error: draftError } = await auth.supabase
    .from("email_drafts")
    .update(draftUpdate)
    .eq("id", parsed.data.draftId)
    .eq("status", "draft")
    .select("id");

  if (draftError || !updateHit(data)) {
    return { ok: false, error: "Could not update the draft." };
  }

  if (next.cartStatus === "contacted" && cartStatus !== "contacted") {
    const { data: cartUpdated, error: cartError } = await auth.supabase
      .from("carts")
      .update({ status: "contacted" })
      .eq("id", draft.cart_id)
      .select("id");

    if (cartError || !updateHit(cartUpdated)) {
      return { ok: false, error: "The draft was updated but the cart status was not." };
    }
  }

  revalidatePath(cartPath(draft.cart_id));
  revalidatePath("/carts");
  return { ok: true, error: null, decided: next.draftStatus };
}

export async function approveDraft(
  prev: DraftActionState,
  formData: FormData,
): Promise<DraftActionState> {
  formData.set("decision", "approve");
  return decideDraft(prev, formData);
}

export async function rejectDraft(
  prev: DraftActionState,
  formData: FormData,
): Promise<DraftActionState> {
  formData.set("decision", "reject");
  return decideDraft(prev, formData);
}
