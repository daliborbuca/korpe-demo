import { expect, test } from "vitest";
import { buildCartEmailPrompt, customerFirstName } from "./cart-email-prompt";

test("customerFirstName keeps the given name and drops the surname", () => {
  expect(customerFirstName("Ivana Horvat")).toBe("Ivana");
  expect(customerFirstName("  Réka Nagy  ")).toBe("Réka");
});

test("prompt is in the customer language and includes name and products", () => {
  const prompt = buildCartEmailPrompt({
    customerName: "Ivana Horvat",
    language: "hr",
    items: [
      { productName: "Linen Throw Blanket", quantity: 1, unitPrice: "€42.00" },
      { productName: "Wool Slippers", quantity: 2, unitPrice: "€29.90" },
    ],
    cartTotal: "€101.80",
  });

  expect(prompt.user).toContain("Napiši kratak, osobni e-mail na hrvatskom");
  expect(prompt.user).toContain("Ivana");
  expect(prompt.user).not.toContain("Horvat");
  expect(prompt.user).toContain("Linen Throw Blanket");
  expect(prompt.user).toContain("Wool Slippers");
  expect(prompt.user).toContain("€42.00");
  expect(prompt.user).toContain("€101.80");
  expect(prompt.user).toMatch(/language: hr/);
});

test("prompt forbids inventing discounts, coupons, deadlines, or extra prices", () => {
  const prompt = buildCartEmailPrompt({
    customerName: "Maja Horvat",
    language: "sl",
    items: [{ productName: "Oak Desk Lamp", quantity: 1, unitPrice: "€58.00" }],
    cartTotal: "€58.00",
  });

  expect(prompt.system.toLowerCase()).toContain("discount");
  expect(prompt.system.toLowerCase()).toContain("coupon");
  expect(prompt.system.toLowerCase()).toContain("deadline");
  expect(prompt.user).toContain("Ne izmišljaj popustov, kuponov, rokov");
  expect(prompt.user).not.toContain("SAVE10");
  expect(prompt.user).not.toContain("24 hours");
});

test("prompt requires two to three short paragraphs and Tim Korpe sign-off", () => {
  const prompt = buildCartEmailPrompt({
    customerName: "Ivana Horvat",
    language: "hr",
    items: [{ productName: "Wool Slippers", quantity: 1, unitPrice: "€29.90" }],
    cartTotal: "€29.90",
  });

  expect(prompt.system).toContain("2 to 3 short paragraphs");
  expect(prompt.system).toContain("Tim Korpe");
});
