import { convertToEur, sumLineItems } from "@/lib/cart-value";
import { parseNumber } from "@/lib/money";
import { createClient } from "@/lib/supabase/server";
import { isUuid } from "@/lib/uuid";
import type { CartListQuery, CartStatus, CountryCode, SortKey, SortOrder } from "./query";

export type CartListItem = {
  id: string;
  customerName: string;
  countryCode: string;
  currency: string;
  value: number;
  valueEur: number;
  abandonedAt: string;
  status: string;
};

export type CartItemDetail = {
  id: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

export type EmailDraftSummary = {
  id: string;
  subject: string;
  body: string;
  status: string;
  language: string;
  createdAt: string;
  approvedAt: string | null;
};

export type CartDetail = {
  id: string;
  status: string;
  currency: string;
  abandonedAt: string;
  value: number;
  valueEur: number;
  customer: {
    name: string;
    email: string;
    countryCode: string;
    language: string;
    currency: string;
  };
  items: CartItemDetail[];
  drafts: EmailDraftSummary[];
};

type CustomerEmbed = {
  name: string;
  email: string;
  country_code: string;
  language: string;
  currency: string;
};

type CartItemEmbed = {
  id?: string;
  quantity: number;
  unit_price: string | number;
  product?: { name: string } | { name: string }[] | null;
};

type CartListRow = {
  id: string;
  status: string;
  currency: string;
  abandoned_at: string;
  customer: CustomerEmbed | CustomerEmbed[] | null;
  items: CartItemEmbed[] | null;
};

type CartDetailRow = CartListRow & {
  drafts: {
    id: string;
    subject: string;
    body: string;
    status: string;
    language: string;
    created_at: string;
    approved_at: string | null;
  }[] | null;
};

function one<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function ratesMap(
  rows: { currency: string; eur_per_unit: string | number }[] | null,
): Map<string, number> {
  const map = new Map<string, number>();
  for (const row of rows ?? []) {
    map.set(row.currency, parseNumber(row.eur_per_unit));
  }
  return map;
}

function cartValue(currency: string, items: CartItemEmbed[] | null, rates: Map<string, number>) {
  const value = sumLineItems(items ?? []);
  const eurPerUnit = rates.get(currency) ?? 0;
  return { value, valueEur: convertToEur(value, eurPerUnit) };
}

function matchesFilters(
  item: CartListItem,
  country: CountryCode | undefined,
  status: CartStatus | undefined,
): boolean {
  if (country && item.countryCode !== country) return false;
  if (status && item.status !== status) return false;
  return true;
}

function compareCarts(
  a: CartListItem,
  b: CartListItem,
  sort: SortKey,
  order: SortOrder,
): number {
  const dir = order === "asc" ? 1 : -1;
  if (sort === "eur") {
    const byEur = (a.valueEur - b.valueEur) * dir;
    if (byEur !== 0) return byEur;
  }
  const byDate = (Date.parse(a.abandonedAt) - Date.parse(b.abandonedAt)) * dir;
  if (byDate !== 0) return byDate;
  return a.id.localeCompare(b.id);
}

export async function getCartList(query: CartListQuery): Promise<{
  carts: CartListItem[];
  error: boolean;
}> {
  const supabase = await createClient();
  const [cartsResult, ratesResult] = await Promise.all([
    supabase
      .from("carts")
      .select(
        `
        id,
        status,
        currency,
        abandoned_at,
        customer:customers (
          name,
          email,
          country_code,
          language,
          currency
        ),
        items:cart_items (
          quantity,
          unit_price
        )
      `,
      ),
    supabase.from("exchange_rates").select("currency, eur_per_unit"),
  ]);

  if (cartsResult.error || ratesResult.error) {
    return { carts: [], error: true };
  }

  const rates = ratesMap(ratesResult.data);
  const carts = ((cartsResult.data ?? []) as CartListRow[])
    .map((row) => {
      const customer = one(row.customer);
      if (!customer) return null;
      const { value, valueEur } = cartValue(row.currency, row.items, rates);
      const item: CartListItem = {
        id: row.id,
        customerName: customer.name,
        countryCode: customer.country_code,
        currency: row.currency,
        value,
        valueEur,
        abandonedAt: row.abandoned_at,
        status: row.status,
      };
      return item;
    })
    .filter((item): item is CartListItem => item !== null)
    .filter((item) => matchesFilters(item, query.country, query.status))
    .sort((a, b) => compareCarts(a, b, query.sort, query.order));

  return { carts, error: false };
}

export function isCartId(value: string): boolean {
  return isUuid(value);
}

export async function getCartDetail(id: string): Promise<CartDetail | null> {
  if (!isCartId(id)) return null;

  const supabase = await createClient();
  const [cartResult, ratesResult] = await Promise.all([
    supabase
      .from("carts")
      .select(
        `
        id,
        status,
        currency,
        abandoned_at,
        customer:customers (
          name,
          email,
          country_code,
          language,
          currency
        ),
        items:cart_items (
          id,
          quantity,
          unit_price,
          product:products (name)
        ),
        drafts:email_drafts (
          id,
          subject,
          body,
          status,
          language,
          created_at,
          approved_at
        )
      `,
      )
      .eq("id", id)
      .maybeSingle(),
    supabase.from("exchange_rates").select("currency, eur_per_unit"),
  ]);

  if (cartResult.error || ratesResult.error || !cartResult.data) {
    return null;
  }

  const row = cartResult.data as CartDetailRow;
  const customer = one(row.customer);
  if (!customer) return null;

  const rates = ratesMap(ratesResult.data);
  const { value, valueEur } = cartValue(row.currency, row.items, rates);
  const items = (row.items ?? []).map((item, index) => {
    const unitPrice = parseNumber(item.unit_price);
    const product = one(item.product);
    return {
      id: item.id ?? `${row.id}-item-${index}`,
      productName: product?.name ?? "Unknown product",
      quantity: item.quantity,
      unitPrice,
      lineTotal: item.quantity * unitPrice,
    };
  });

  const drafts = [...(row.drafts ?? [])]
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
    .map((draft) => ({
      id: draft.id,
      subject: draft.subject,
      body: draft.body,
      status: draft.status,
      language: draft.language,
      createdAt: draft.created_at,
      approvedAt: draft.approved_at,
    }));

  return {
    id: row.id,
    status: row.status,
    currency: row.currency,
    abandonedAt: row.abandoned_at,
    value,
    valueEur,
    customer: {
      name: customer.name,
      email: customer.email,
      countryCode: customer.country_code,
      language: customer.language,
      currency: customer.currency,
    },
    items,
    drafts,
  };
}
