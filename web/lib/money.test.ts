import { expect, test } from "vitest";
import {
  formatMoney,
  moneyFractionDigits,
  parseNumber,
  roundMoney,
} from "./money";

test("HUF uses 0 fraction digits; EUR, CZK, and RON use 2", () => {
  expect(moneyFractionDigits("HUF")).toBe(0);
  expect(moneyFractionDigits("EUR")).toBe(2);
  expect(moneyFractionDigits("CZK")).toBe(2);
  expect(moneyFractionDigits("RON")).toBe(2);
});

test("parseNumber accepts numeric strings from Postgres", () => {
  expect(parseNumber("16800.00")).toBe(16800);
  expect(parseNumber(42.5)).toBe(42.5);
});

test("roundMoney uses Math.round (half away from zero for positives)", () => {
  expect(roundMoney(0.504, 2)).toBe(0.5);
  expect(roundMoney(0.505, 2)).toBe(0.51);
  expect(roundMoney(16800.4, 0)).toBe(16800);
  expect(roundMoney(16800.5, 0)).toBe(16801);
});

test("formatMoney shows HUF without a fractional part", () => {
  const formatted = formatMoney(16800, "HUF");
  expect(formatted.replace(/[^\d]/g, "")).toBe("16800");
  expect(formatted).not.toMatch(/16800[.,]\d/);
});

test("formatMoney shows EUR, CZK, and RON with two decimals", () => {
  expect(formatMoney(42, "EUR")).toMatch(/42\.00/);
  expect(formatMoney(1050, "CZK")).toMatch(/1,?050\.00/);
  expect(formatMoney(210.5, "RON")).toMatch(/210\.50/);
});
