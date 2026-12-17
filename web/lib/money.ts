export const CART_CURRENCIES = ["EUR", "HUF", "CZK", "RON"] as const;
export type CartCurrency = (typeof CART_CURRENCIES)[number];

const MONEY_LOCALE = "en-GB";

export function isCartCurrency(value: string): value is CartCurrency {
  return (CART_CURRENCIES as readonly string[]).includes(value);
}

export function parseNumber(value: string | number): number {
  const amount = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(amount)) {
    throw new Error("Invalid numeric value");
  }
  return amount;
}

/** HUF is shown as whole forints. EUR, CZK, and RON use 2 fraction digits. */
export function moneyFractionDigits(currency: string): number {
  return currency === "HUF" ? 0 : 2;
}

/** Half-away-from-zero for positive values, via Math.round. */
export function roundMoney(value: number, fractionDigits: number): number {
  const factor = 10 ** fractionDigits;
  return Math.round(value * factor) / factor;
}

export function formatMoney(
  amount: number,
  currency: string,
  locale = MONEY_LOCALE,
): string {
  const digits = moneyFractionDigits(currency);
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(amount);
}
