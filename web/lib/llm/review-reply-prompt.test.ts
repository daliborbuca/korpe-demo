import { expect, test } from "vitest";
import { buildReviewReplyPrompt } from "./review-reply-prompt";

test("prompt is in the review language and includes the review text", () => {
  const prompt = buildReviewReplyPrompt({
    language: "hr",
    rating: 2,
    body: "Šalica je lijepa, ali rub ima malu nazubljenu crtu.",
    productName: "Stoneware Mug Pair",
  });

  expect(prompt.user).toContain("Razvrstaj recenziju");
  expect(prompt.user).toContain("Šalica je lijepa");
  expect(prompt.user).toContain("Stoneware Mug Pair");
  expect(prompt.user).toContain("language: hr");
  expect(prompt.user).toContain("2/5");
});

test("prompt forbids inventing refunds, discounts, or extra facts", () => {
  const prompt = buildReviewReplyPrompt({
    language: "sl",
    rating: 5,
    body: "Odeja je mehka.",
    productName: "Linen Throw Blanket",
  });
  expect(prompt.system.toLowerCase()).toContain("discount");
  expect(prompt.system.toLowerCase()).toContain("refund");
  expect(prompt.system).toContain("Do not invent facts");
});
