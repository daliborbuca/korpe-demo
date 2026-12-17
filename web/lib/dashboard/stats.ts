import { convertToEur, sumLineItems, type LineItem } from "@/lib/cart-value";
import { parseNumber, roundMoney } from "@/lib/money";

export type DashboardCart = {
  status: string;
  currency: string;
  items: LineItem[];
};

export type DashboardLlmCall = {
  costUsd: number;
};

export function countContactedCarts(carts: readonly DashboardCart[]): number {
  return carts.filter((cart) => cart.status === "contacted").length;
}

export function countApprovedEmails(
  drafts: readonly { status: string }[],
): number {
  return drafts.filter((draft) => draft.status === "approved").length;
}

export function countApprovedReplies(
  reviews: readonly { replyStatus: string | null }[],
): number {
  return reviews.filter((review) => review.replyStatus === "approved").length;
}

export function contactedCartsValueEur(
  carts: readonly DashboardCart[],
  rates: Map<string, number>,
): number {
  const total = carts
    .filter((cart) => cart.status === "contacted")
    .reduce((sum, cart) => {
      const value = sumLineItems(cart.items);
      return sum + convertToEur(value, rates.get(cart.currency) ?? 0);
    }, 0);
  return roundMoney(total, 2);
}

export function totalModelCostUsd(calls: readonly DashboardLlmCall[]): number {
  const total = calls.reduce((sum, call) => sum + call.costUsd, 0);
  return Math.round(total * 1_000_000) / 1_000_000;
}

export function parseCostUsd(value: string | number): number {
  return parseNumber(value);
}
