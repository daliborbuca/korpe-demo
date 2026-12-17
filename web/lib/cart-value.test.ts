import { expect, test } from "vitest";
import { convertToEur, sumLineItems } from "./cart-value";

test("sumLineItems multiplies quantity by unit_price", () => {
  expect(sumLineItems([])).toBe(0);
  expect(
    sumLineItems([
      { quantity: 2, unit_price: 10 },
      { quantity: 1, unit_price: 4.5 },
    ]),
  ).toBe(24.5);
});

test("sumLineItems accepts Postgres numeric strings", () => {
  expect(
    sumLineItems([
      { quantity: 2, unit_price: "16800.00" },
      { quantity: 1, unit_price: "11600.00" },
    ]),
  ).toBe(45200);
});

test("convertToEur multiplies by eur_per_unit from exchange_rates", () => {
  expect(convertToEur(42, 1)).toBe(42);
  expect(convertToEur(16800, 0.0025)).toBe(42);
  expect(convertToEur(1050, 0.04)).toBe(42);
  expect(convertToEur(210, 0.2)).toBe(42);
});

/**
 * Rounding: EUR is stored/displayed at 2 decimal places using Math.round
 * (half away from zero for positive numbers). HUF * 0.0025 often lands
 * on a half-cent, which is why 202 HUF becomes 0.51 EUR.
 */
test("convertToEur rounds HUF to euro cents with Math.round", () => {
  expect(convertToEur(1, 0.0025)).toBe(0);
  expect(convertToEur(200, 0.0025)).toBe(0.5);
  expect(convertToEur(201, 0.0025)).toBe(0.5);
  expect(convertToEur(202, 0.0025)).toBe(0.51);
});
