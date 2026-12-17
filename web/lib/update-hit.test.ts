import { expect, test } from "vitest";
import { updateHit } from "./update-hit";

test("treats a returned row as a successful update", () => {
  expect(updateHit([{ id: "1" }])).toBe(true);
  expect(updateHit([])).toBe(false);
  expect(updateHit(null)).toBe(false);
  expect(updateHit(undefined)).toBe(false);
});
