import Link from "next/link";
import { io } from "next/cache";
import { Suspense } from "react";
import { getCartList, type CartListItem } from "@/lib/carts/data";
import { formatAbandonedAt } from "@/lib/carts/format";
import {
  CART_STATUSES,
  COUNTRY_CODES,
  cartListHref,
  nextSortQuery,
  parseCartListQuery,
  type CartListQuery,
  type SortKey,
} from "@/lib/carts/query";
import { formatMoney } from "@/lib/money";

export const metadata = {
  title: "Carts",
};

export default function CartsPage({ searchParams }: PageProps<"/carts">) {
  return (
    <main className="px-4 py-6 sm:px-6">
      <div className="mb-5">
        <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          Abandoned carts
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Filter by country and status. Open a row to inspect items and drafts.
        </p>
      </div>
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading carts…</p>}>
        <CartsTable searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function CartsTable({
  searchParams,
}: Pick<PageProps<"/carts">, "searchParams">) {
  await io();
  const query = parseCartListQuery(await searchParams);
  const { carts, error } = await getCartList(query);

  if (error) {
    return (
      <p className="text-sm text-red-700 dark:text-red-400">
        Could not load carts. Try again.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <FilterForm query={query} />
      {carts.length === 0 ? (
        <p className="rounded-md border border-zinc-200 bg-white px-4 py-8 text-center text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
          No carts match these filters.
        </p>
      ) : (
        <div>
          <ul className="flex flex-col gap-3 sm:hidden">
            {carts.map((cart) => (
              <li key={cart.id}>
                <CartCard cart={cart} />
              </li>
            ))}
          </ul>
          <div className="hidden overflow-x-auto rounded-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 sm:block">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-xs font-medium uppercase tracking-wide text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                <tr>
                  <th className="px-4 py-2.5">Customer</th>
                  <th className="px-4 py-2.5">Country</th>
                  <th className="px-4 py-2.5">Value</th>
                  <th className="px-4 py-2.5">
                    <SortLink column="eur" query={query}>
                      Value (EUR)
                    </SortLink>
                  </th>
                  <th className="px-4 py-2.5">
                    <SortLink column="date" query={query}>
                      Abandoned
                    </SortLink>
                  </th>
                  <th className="px-4 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody>
                {carts.map((cart) => (
                  <CartRow key={cart.id} cart={cart} />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function FilterForm({ query }: { query: CartListQuery }) {
  return (
    <form
      key={cartListHref(query)}
      method="get"
      action="/carts"
      className="flex flex-wrap items-end gap-3"
    >
      <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-400">
        Country
        <select
          name="country"
          defaultValue={query.country ?? ""}
          className="rounded-md border border-zinc-300 bg-white px-2 py-1.5 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
        >
          <option value="">All</option>
          {COUNTRY_CODES.map((code) => (
            <option key={code} value={code}>
              {code}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-400">
        Status
        <select
          name="status"
          defaultValue={query.status ?? ""}
          className="rounded-md border border-zinc-300 bg-white px-2 py-1.5 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
        >
          <option value="">All</option>
          {CART_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </label>
      {query.sort !== "date" ? (
        <input type="hidden" name="sort" value={query.sort} />
      ) : null}
      {query.order !== "desc" ? (
        <input type="hidden" name="order" value={query.order} />
      ) : null}
      <button
        type="submit"
        className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
      >
        Apply
      </button>
      {query.country || query.status ? (
        <Link
          href={cartListHref({ sort: query.sort, order: query.order })}
          className="px-1 py-1.5 text-sm text-zinc-600 underline underline-offset-2 dark:text-zinc-400"
        >
          Clear
        </Link>
      ) : null}
    </form>
  );
}

function SortLink({
  column,
  query,
  children,
}: {
  column: SortKey;
  query: CartListQuery;
  children: string;
}) {
  const active = query.sort === column;
  return (
    <Link
      href={cartListHref(nextSortQuery(query, column))}
      className="inline-flex items-center gap-1 hover:text-zinc-800 dark:hover:text-zinc-200"
    >
      {children}
      {active ? (query.order === "asc" ? "↑" : "↓") : null}
    </Link>
  );
}

function CartCard({ cart }: { cart: CartListItem }) {
  return (
    <Link
      href={`/carts/${cart.id}`}
      className="block rounded-md border border-zinc-200 bg-white p-4 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800/60"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 font-medium break-words text-zinc-900 dark:text-zinc-50">
          {cart.customerName}
        </p>
        <p className="shrink-0 text-sm text-zinc-600 dark:text-zinc-400">
          {cart.countryCode}
        </p>
      </div>
      <p className="mt-2 text-sm tabular-nums text-zinc-700 dark:text-zinc-300">
        {formatMoney(cart.value, cart.currency)}
        {cart.currency === "EUR" ? null : (
          <>
            <span className="text-zinc-400 dark:text-zinc-500"> · </span>
            {formatMoney(cart.valueEur, "EUR")}
          </>
        )}
      </p>
      <div className="mt-2 flex items-center justify-between gap-3">
        <p className="min-w-0 text-sm text-zinc-600 dark:text-zinc-400">
          {formatAbandonedAt(cart.abandonedAt)}
        </p>
        <StatusBadge status={cart.status} />
      </div>
    </Link>
  );
}

function CartRow({ cart }: { cart: CartListItem }) {
  return (
    <tr className="border-t border-zinc-100 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800/60">
      <td className="px-4 py-2.5">
        <Link
          href={`/carts/${cart.id}`}
          className="font-medium text-zinc-900 hover:underline dark:text-zinc-50"
        >
          {cart.customerName}
        </Link>
      </td>
      <td className="px-4 py-2.5 text-zinc-700 dark:text-zinc-300">
        {cart.countryCode}
      </td>
      <td className="px-4 py-2.5 tabular-nums text-zinc-700 dark:text-zinc-300">
        {formatMoney(cart.value, cart.currency)}
      </td>
      <td className="px-4 py-2.5 tabular-nums text-zinc-700 dark:text-zinc-300">
        {formatMoney(cart.valueEur, "EUR")}
      </td>
      <td className="px-4 py-2.5 text-zinc-700 dark:text-zinc-300">
        {formatAbandonedAt(cart.abandonedAt)}
      </td>
      <td className="px-4 py-2.5">
        <StatusBadge status={cart.status} />
      </td>
    </tr>
  );
}

function StatusBadge({ status }: { status: string }) {
  const contacted = status === "contacted";
  return (
    <span
      className={
        contacted
          ? "inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
          : "inline-flex rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-950 dark:text-amber-300"
      }
    >
      {status}
    </span>
  );
}
