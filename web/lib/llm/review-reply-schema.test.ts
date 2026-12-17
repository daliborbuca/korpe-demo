import { expect, test } from "vitest";
import { parseReviewReply } from "./review-reply-schema";

const valid = {
  category: "complaint",
  reply: "Žao nam je zbog ruba šalice. Javite se da dogovorimo zamjenu.",
  language: "hr",
};

test("accepts a reply in the review language", () => {
  expect(parseReviewReply(valid, "hr")).toEqual({ ok: true, data: valid });
});

test("rejects a language mismatch", () => {
  expect(parseReviewReply(valid, "sl").ok).toBe(false);
});

test("rejects an unknown category", () => {
  expect(
    parseReviewReply({ ...valid, category: "spam" }, "hr").ok,
  ).toBe(false);
});
