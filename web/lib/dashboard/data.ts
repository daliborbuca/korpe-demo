import { createClient } from "@/lib/supabase/server";
import { parseNumber } from "@/lib/money";
import {
  contactedCartsValueEur,
  countApprovedEmails,
  countApprovedReplies,
  countContactedCarts,
  parseCostUsd,
  totalModelCostUsd,
  type DashboardCart,
} from "./stats";

export type DashboardCall = {
  id: string;
  model: string;
  purpose: string;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
  createdAt: string;
};

export type DashboardStats = {
  contactedCarts: number;
  approvedEmails: number;
  approvedReplies: number;
  contactedValueEur: number;
  modelCostUsd: number;
  calls: DashboardCall[];
};

type CartRow = {
  status: string;
  currency: string;
  items: { quantity: number; unit_price: string | number }[] | null;
};

export async function getDashboardStats(): Promise<
  { stats: DashboardStats; error: false } | { stats: null; error: true }
> {
  const supabase = await createClient();
  const [cartsResult, draftsResult, reviewsResult, ratesResult, callsResult] =
    await Promise.all([
      supabase.from("carts").select(
        `
      status,
      currency,
      items:cart_items ( quantity, unit_price )
    `,
      ),
      supabase.from("email_drafts").select("status"),
      supabase.from("reviews").select("reply_status"),
      supabase.from("exchange_rates").select("currency, eur_per_unit"),
      supabase
        .from("llm_calls")
        .select("id, model, purpose, input_tokens, output_tokens, cost_usd, created_at")
        .order("created_at", { ascending: false }),
    ]);

  if (
    cartsResult.error ||
    draftsResult.error ||
    reviewsResult.error ||
    ratesResult.error ||
    callsResult.error
  ) {
    return { stats: null, error: true };
  }

  const rates = new Map<string, number>();
  for (const row of ratesResult.data ?? []) {
    rates.set(row.currency, parseNumber(row.eur_per_unit));
  }

  const carts: DashboardCart[] = ((cartsResult.data ?? []) as CartRow[]).map(
    (row) => ({
      status: row.status,
      currency: row.currency,
      items: row.items ?? [],
    }),
  );

  const calls: DashboardCall[] = (callsResult.data ?? []).map((row) => ({
    id: row.id,
    model: row.model,
    purpose: row.purpose,
    inputTokens: row.input_tokens,
    outputTokens: row.output_tokens,
    costUsd: parseCostUsd(row.cost_usd),
    createdAt: row.created_at,
  }));

  return {
    error: false,
    stats: {
      contactedCarts: countContactedCarts(carts),
      approvedEmails: countApprovedEmails(draftsResult.data ?? []),
      approvedReplies: countApprovedReplies(
        (reviewsResult.data ?? []).map((row) => ({
          replyStatus: row.reply_status,
        })),
      ),
      contactedValueEur: contactedCartsValueEur(carts, rates),
      modelCostUsd: totalModelCostUsd(calls),
      calls,
    },
  };
}
