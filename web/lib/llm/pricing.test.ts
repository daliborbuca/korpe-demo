import { expect, test } from "vitest";
import { calculateCostUsd, getTokenRates } from "./pricing";

test("Haiku 5.5 uses $0.10 / $0.50 per MTok for prompts up to 100k", () => {
  expect(getTokenRates("claude-haiku-5-5", 1_000)).toEqual({
    inputPerMillion: 0.1,
    outputPerMillion: 0.5,
  });
  expect(getTokenRates("claude-haiku-5-5", 100_000)).toEqual({
    inputPerMillion: 0.1,
    outputPerMillion: 0.5,
  });
  expect(calculateCostUsd("claude-haiku-5-5", 100_000, 0)).toBe(0.01);
  expect(calculateCostUsd("claude-haiku-5-5", 0, 1_000_000)).toBe(0.5);
  expect(calculateCostUsd("claude-haiku-5-5", 1000, 500)).toBe(0.00035);
});

test("Haiku 5.5 uses $0.50 / $2.50 per MTok when input is over 100k", () => {
  expect(getTokenRates("claude-haiku-5-5", 100_001)).toEqual({
    inputPerMillion: 0.5,
    outputPerMillion: 2.5,
  });
  expect(calculateCostUsd("claude-haiku-5-5", 200_000, 1_000_000)).toBe(2.6);
});

test("Haiku 4.5 family matches $1 / $5 per MTok from the same pricing page", () => {
  expect(calculateCostUsd("claude-haiku-4-5", 1_000_000, 1_000_000)).toBe(6);
});

test("unknown model ids are rejected instead of inventing a price", () => {
  expect(() => calculateCostUsd("claude-made-up-9", 10, 10)).toThrow(
    /No official token price/,
  );
});
