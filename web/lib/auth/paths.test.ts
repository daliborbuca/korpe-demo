import { expect, test } from "vitest";
import { getSafeNextPath, isPublicPath } from "./paths";

test("login and auth routes are public", () => {
  expect(isPublicPath("/login")).toBe(true);
  expect(isPublicPath("/auth/callback")).toBe(true);
  expect(isPublicPath("/auth/confirm")).toBe(true);
});

test("app pages require a session", () => {
  expect(isPublicPath("/")).toBe(false);
  expect(isPublicPath("/carts")).toBe(false);
  expect(isPublicPath("/reviews")).toBe(false);
  expect(isPublicPath("/dashboard")).toBe(false);
  expect(isPublicPath("/login/extra")).toBe(false);
});

test("next path must be a same-origin relative path", () => {
  expect(getSafeNextPath("/carts")).toBe("/carts");
  expect(getSafeNextPath("/carts/abc")).toBe("/carts/abc");
  expect(getSafeNextPath("https://evil.example/phish")).toBe("/carts");
  expect(getSafeNextPath("//evil.example")).toBe("/carts");
  expect(getSafeNextPath(null)).toBe("/carts");
});
