import { expect, test } from "vitest";
import {
  contactedCartsValueEur,
  countApprovedEmails,
  countApprovedReplies,
  countContactedCarts,
  totalModelCostUsd,
} from "./stats";

const rates = new Map([
  ["EUR", 1],
  ["HUF", 0.0025],
]);

test("counts contacted carts and approved emails", () => {
  expect(
    countContactedCarts([
      { status: "abandoned", currency: "EUR", items: [] },
      { status: "contacted", currency: "EUR", items: [] },
      { status: "contacted", currency: "HUF", items: [] },
    ]),
  ).toBe(2);
  expect(
    countApprovedEmails([
      { status: "draft" },
      { status: "approved" },
      { status: "rejected" },
      { status: "approved" },
    ]),
  ).toBe(2);
  expect(
    countApprovedReplies([
      { replyStatus: null },
      { replyStatus: "draft" },
      { replyStatus: "approved" },
      { replyStatus: "rejected" },
      { replyStatus: "approved" },
    ]),
  ).toBe(2);
});

test("sums contacted cart value in EUR using exchange_rates", () => {
  expect(
    contactedCartsValueEur(
      [
        {
          status: "abandoned",
          currency: "EUR",
          items: [{ quantity: 1, unit_price: 99 }],
        },
        {
          status: "contacted",
          currency: "EUR",
          items: [{ quantity: 2, unit_price: 10 }],
        },
        {
          status: "contacted",
          currency: "HUF",
          items: [{ quantity: 1, unit_price: 16800 }],
        },
      ],
      rates,
    ),
  ).toBe(62);
});

test("adds model call costs to six decimal places", () => {
  expect(
    totalModelCostUsd([{ costUsd: 0.00035 }, { costUsd: 0.001 }, { costUsd: 0.000001 }]),
  ).toBe(0.001351);
  expect(totalModelCostUsd([])).toBe(0);
});
