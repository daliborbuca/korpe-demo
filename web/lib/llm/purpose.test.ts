import { expect, test } from "vitest";
import {
  cartEmailPurpose,
  formatPurposeLabel,
  reviewReplyPurpose,
} from "./purpose";

test("labels a cart email purpose without the uuid", () => {
  expect(formatPurposeLabel(cartEmailPurpose("abc", false))).toBe("Cart email");
});

test("labels a review reply purpose without the uuid", () => {
  expect(formatPurposeLabel(reviewReplyPurpose("abc", false))).toBe(
    "Review reply",
  );
});

test("marks an invalid purpose as failed", () => {
  expect(formatPurposeLabel(cartEmailPurpose("abc", true))).toBe(
    "Cart email (failed)",
  );
  expect(formatPurposeLabel(reviewReplyPurpose("abc", true))).toBe(
    "Review reply (failed)",
  );
  expect(formatPurposeLabel("other:invalid")).toBe("Model call (failed)");
});

test("falls back for an unknown purpose", () => {
  expect(formatPurposeLabel("other")).toBe("Model call");
});
