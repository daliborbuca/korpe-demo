import { expect, test } from "vitest";
import { cartListHref, nextSortQuery, parseCartListQuery } from "./query";

test("parseCartListQuery ignores unknown country and status", () => {
  expect(
    parseCartListQuery({ country: "XX", status: "nope", sort: "x", order: "up" }),
  ).toEqual({
    country: undefined,
    status: undefined,
    sort: "date",
    order: "desc",
  });
});

test("parseCartListQuery keeps valid filters and sort", () => {
  expect(
    parseCartListQuery({
      country: "HU",
      status: "abandoned",
      sort: "eur",
      order: "asc",
    }),
  ).toEqual({
    country: "HU",
    status: "abandoned",
    sort: "eur",
    order: "asc",
  });
});

test("cartListHref omits default date desc", () => {
  expect(cartListHref({ sort: "date", order: "desc" })).toBe("/carts");
  expect(
    cartListHref({ country: "HU", status: "abandoned", sort: "eur", order: "asc" }),
  ).toBe("/carts?country=HU&status=abandoned&sort=eur&order=asc");
});

test("nextSortQuery toggles order on the active column and defaults to desc", () => {
  const base = parseCartListQuery({ country: "SI" });
  expect(nextSortQuery(base, "eur")).toMatchObject({ sort: "eur", order: "desc" });
  expect(nextSortQuery({ ...base, sort: "eur", order: "desc" }, "eur")).toMatchObject({
    sort: "eur",
    order: "asc",
  });
});
