import { expect, test } from "vitest";
import { applyDraftDecision } from "./draft-status";

test("approving a draft marks it approved and the cart contacted", () => {
  expect(
    applyDraftDecision({ draftStatus: "draft", cartStatus: "abandoned" }, "approve"),
  ).toEqual({
    ok: true,
    draftStatus: "approved",
    cartStatus: "contacted",
    setApprovedMeta: true,
  });
});

test("rejecting a draft does not contact the cart", () => {
  expect(
    applyDraftDecision({ draftStatus: "draft", cartStatus: "abandoned" }, "reject"),
  ).toEqual({
    ok: true,
    draftStatus: "rejected",
    cartStatus: "abandoned",
    setApprovedMeta: false,
  });
});

test("rejecting after another draft already contacted the cart keeps contacted", () => {
  expect(
    applyDraftDecision({ draftStatus: "draft", cartStatus: "contacted" }, "reject"),
  ).toMatchObject({ cartStatus: "contacted", draftStatus: "rejected" });
});

test("already decided drafts cannot change", () => {
  expect(
    applyDraftDecision({ draftStatus: "approved", cartStatus: "contacted" }, "approve")
      .ok,
  ).toBe(false);
  expect(
    applyDraftDecision({ draftStatus: "rejected", cartStatus: "abandoned" }, "reject")
      .ok,
  ).toBe(false);
});
