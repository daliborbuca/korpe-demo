import { expect, test } from "vitest";
import {
  applyDraftDecision,
  draftStatusLabel,
  parseDecideDraftInput,
  parseSaveDraftInput,
} from "./draft-status";

const draftId = "a4000001-4000-8000-8000-000000000001";

function form(entries: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) {
    data.set(key, value);
  }
  return data;
}

test("save input trims subject and body", () => {
  expect(
    parseSaveDraftInput(
      form({ draftId, subject: "  Hello  ", body: "  Body  " }),
    ),
  ).toEqual({
    ok: true,
    data: { draftId, subject: "Hello", body: "Body" },
  });
  expect(
    parseSaveDraftInput(form({ draftId, subject: "Hi", body: "   " })),
  ).toEqual({ ok: false, error: "Subject and body cannot be empty." });
});

test("decide input includes the current subject and body", () => {
  expect(
    parseDecideDraftInput(
      form({
        draftId,
        subject: "Hello",
        body: "Body",
        decision: "approve",
      }),
    ),
  ).toEqual({
    ok: true,
    data: { draftId, subject: "Hello", body: "Body", decision: "approve" },
  });
  expect(
    parseDecideDraftInput(
      form({ draftId, subject: "Hello", body: "Body", decision: "skip" }),
    ),
  ).toEqual({ ok: false, error: "Unknown decision." });
});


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

test("labels draft statuses", () => {
  expect(draftStatusLabel("approved")).toBe("Approved");
  expect(draftStatusLabel("rejected")).toBe("Rejected");
  expect(draftStatusLabel("draft")).toBe("Draft");
  expect(draftStatusLabel(null)).toBe("—");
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
