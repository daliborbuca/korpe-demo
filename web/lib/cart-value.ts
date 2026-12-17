import { parseNumber, roundMoney } from "./money";

export type LineItem = {
  quantity: number;
  unit_price: string | number;
};

export function sumLineItems(items: readonly LineItem[]): number {
  return items.reduce((sum, item) => {
    return sum + item.quantity * parseNumber(item.unit_price);
  }, 0);
}

/**
 * Convert an amount in a cart currency to EUR.
 * `eurPerUnit` is exchange_rates.eur_per_unit (EUR value of one currency unit).
 * The result is rounded to 2 decimal places (euro cents).
 */
export function convertToEur(amount: number, eurPerUnit: number): number {
  return roundMoney(amount * eurPerUnit, 2);
}
