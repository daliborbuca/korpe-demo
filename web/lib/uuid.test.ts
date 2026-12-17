import { expect, test } from "vitest";
import { isUuid } from "./uuid";

test("accepts a canonical seed UUID", () => {
  expect(isUuid("a3000001-4000-8000-8000-00000000000e")).toBe(true);
});

test("rejects an extra group like 8-4-4-4-4-12", () => {
  expect(isUuid("a3000001-4000-8000-8000-0000-00000000000e")).toBe(false);
});

test("rejects empty and non-uuid strings", () => {
  expect(isUuid("")).toBe(false);
  expect(isUuid("not-a-uuid")).toBe(false);
});
