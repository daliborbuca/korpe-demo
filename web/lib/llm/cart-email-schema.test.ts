import { expect, test } from "vitest";
import { parseCartEmailDraft, parseJsonObject } from "./cart-email-schema";

const valid = {
  subject: "Vaša košarica",
  body: "Pozdrav Ivana, ostavili ste Linen Throw Blanket u košarici.",
  language: "hr",
};

test("accepts a draft whose language matches the customer", () => {
  expect(parseCartEmailDraft(valid, "hr")).toEqual({ ok: true, data: valid });
});

test("rejects a draft when the language does not match the customer", () => {
  expect(parseCartEmailDraft(valid, "sl")).toEqual({
    ok: false,
    error: "The draft language does not match the customer language.",
  });
});

test("rejects missing subject or body", () => {
  expect(parseCartEmailDraft({ ...valid, subject: "  " }, "hr").ok).toBe(false);
  expect(parseCartEmailDraft({ ...valid, body: "" }, "hr").ok).toBe(false);
});

test("parseJsonObject reads a raw object or a fenced payload", () => {
  expect(parseJsonObject(JSON.stringify(valid))).toEqual(valid);
  expect(parseJsonObject("prefix " + JSON.stringify(valid) + " trailing")).toEqual(
    valid,
  );
});
