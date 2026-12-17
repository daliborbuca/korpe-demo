export const COUNTRY_CODES = ["SI", "HR", "HU", "CZ", "SK", "RO"] as const;
export const CART_STATUSES = ["abandoned", "contacted"] as const;
export const SORT_KEYS = ["eur", "date"] as const;
export const SORT_ORDERS = ["asc", "desc"] as const;

export type CountryCode = (typeof COUNTRY_CODES)[number];
export type CartStatus = (typeof CART_STATUSES)[number];
export type SortKey = (typeof SORT_KEYS)[number];
export type SortOrder = (typeof SORT_ORDERS)[number];

export type CartListQuery = {
  country: CountryCode | undefined;
  status: CartStatus | undefined;
  sort: SortKey;
  order: SortOrder;
};

export type SearchParamValue = string | string[] | undefined;

export type CartListSearchParams = {
  country?: SearchParamValue;
  status?: SearchParamValue;
  sort?: SearchParamValue;
  order?: SearchParamValue;
};

const DEFAULT_SORT: SortKey = "date";
const DEFAULT_ORDER: SortOrder = "desc";

function firstParam(value: SearchParamValue): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value || undefined;
}

function includes<T extends string>(
  options: readonly T[],
  value: string | undefined,
): value is T {
  return value !== undefined && (options as readonly string[]).includes(value);
}

/** Unknown country/status/sort/order values are ignored (no 500). */
export function parseCartListQuery(
  searchParams: CartListSearchParams,
): CartListQuery {
  const country = firstParam(searchParams.country);
  const status = firstParam(searchParams.status);
  const sort = firstParam(searchParams.sort);
  const order = firstParam(searchParams.order);

  return {
    country: includes(COUNTRY_CODES, country) ? country : undefined,
    status: includes(CART_STATUSES, status) ? status : undefined,
    sort: includes(SORT_KEYS, sort) ? sort : DEFAULT_SORT,
    order: includes(SORT_ORDERS, order) ? order : DEFAULT_ORDER,
  };
}

export function cartListHref(query: Partial<CartListQuery>): string {
  const params = new URLSearchParams();
  if (query.country) params.set("country", query.country);
  if (query.status) params.set("status", query.status);
  if (query.sort && query.sort !== DEFAULT_SORT) params.set("sort", query.sort);
  if (query.order && query.order !== DEFAULT_ORDER) {
    params.set("order", query.order);
  }
  const qs = params.toString();
  return qs ? `/carts?${qs}` : "/carts";
}

export function nextSortQuery(
  query: CartListQuery,
  column: SortKey,
): CartListQuery {
  const order: SortOrder =
    query.sort === column && query.order === "desc" ? "asc" : "desc";
  return {
    country: query.country,
    status: query.status,
    sort: column,
    order,
  };
}
