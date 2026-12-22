import { expect, test } from "vitest";
import {
  applyReviewReplyDecision,
  canGenerateReviewReply,
  parseDecideReviewReplyInput,
  parseReviewIdInput,
  parseSaveReviewReplyInput,
  replyStatusLabel,
} from "./reply-status";

const reviewId = "a5000001-4000-8000-8000-000000000001";

function form(entries: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) {
    data.set(key, value);
  }
  return data;
}

test("review id input rejects a non-uuid", () => {
  expect(parseReviewIdInput(form({ reviewId })).ok).toBe(true);
  expect(parseReviewIdInput(form({ reviewId: "nope" }))).toEqual({
    ok: false,
    error: "This review was not found.",
  });
});

test("save input requires a uuid and a non-empty body", () => {
  expect(
    parseSaveReviewReplyInput(form({ reviewId, body: "  Hvala.  " })),
  ).toEqual({ ok: true, data: { reviewId, body: "Hvala." } });
  expect(parseSaveReviewReplyInput(form({ reviewId: "nope", body: "Hi" })).ok).toBe(
    false,
  );
  expect(parseSaveReviewReplyInput(form({ reviewId, body: "   " }))).toEqual({
    ok: false,
    error: "Reply cannot be empty.",
  });
});

test("decide input requires the current reply body", () => {
  expect(
    parseDecideReviewReplyInput(
      form({ reviewId, decision: "approve", body: "  Hvala.  " }),
    ),
  ).toEqual({
    ok: true,
    data: { reviewId, decision: "approve", body: "Hvala." },
  });
  expect(
    parseDecideReviewReplyInput(
      form({ reviewId, decision: "approve", body: "   " }),
    ),
  ).toEqual({ ok: false, error: "Reply cannot be empty." });
  expect(
    parseDecideReviewReplyInput(
      form({ reviewId, decision: "skip", body: "Hvala." }),
    ),
  ).toEqual({ ok: false, error: "Unknown decision." });
});

test("approving a draft sets approved metadata", () => {
  expect(applyReviewReplyDecision("draft", "approve")).toEqual({
    ok: true,
    replyStatus: "approved",
    setApprovedMeta: true,
  });
});

test("rejecting a draft does not set approved metadata", () => {
  expect(applyReviewReplyDecision("draft", "reject")).toEqual({
    ok: true,
    replyStatus: "rejected",
    setApprovedMeta: false,
  });
});

test("already decided replies cannot change", () => {
  expect(applyReviewReplyDecision("approved", "approve").ok).toBe(false);
  expect(applyReviewReplyDecision("rejected", "reject").ok).toBe(false);
  expect(applyReviewReplyDecision(null, "approve").ok).toBe(false);
});

test("blocks generating over an approved reply", () => {
  expect(canGenerateReviewReply("approved")).toBe(false);
  expect(canGenerateReviewReply("draft")).toBe(true);
  expect(canGenerateReviewReply("rejected")).toBe(true);
  expect(canGenerateReviewReply(null)).toBe(true);
});

test("labels reply statuses for the list", () => {
  expect(replyStatusLabel("draft")).toBe("Draft");
  expect(replyStatusLabel("approved")).toBe("Approved");
  expect(replyStatusLabel("rejected")).toBe("Rejected");
  expect(replyStatusLabel(null)).toBe("—");
});
