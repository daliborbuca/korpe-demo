import Link from "next/link";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CARTS_PATH } from "@/lib/auth/paths";
import { getCartDetail, type CartDetail } from "@/lib/carts/data";
import { formatAbandonedAt } from "@/lib/carts/format";
import { formatMoney } from "@/lib/money";
import { DraftPanel } from "./draft-panel";

export const maxDuration = 60;

export const metadata = {
  title: "Cart",
};

export default function CartDetailPage({
  params,
}: PageProps<"/carts/[id]">) {
  return (
    <main className="px-6 py-6">
      <p className="mb-4">
        <Link
          href={CARTS_PATH}
          className="text-sm text-zinc-600 underline underline-offset-2 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          ← Carts
        </Link>
      </p>
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading cart…</p>}>
        <CartDetail params={params} />
      </Suspense>
    </main>
  );
}

async function CartDetail({
  params,
}: Pick<PageProps<"/carts/[id]">, "params">) {
  await io();
  const { id } = await params;
  const cart = await getCartDetail(id);
  if (!cart) {
    notFound();
  }

  return <CartDetailView cart={cart} />;
}

function CartDetailView({ cart }: { cart: CartDetail }) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          {cart.customer.name}
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Abandoned {formatAbandonedAt(cart.abandonedAt)} · {cart.status}
        </p>
      </div>

      <section className="rounded-md border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="mb-3 text-xs font-medium uppercase tracking-wide text-zinc-500">
          Customer
        </h2>
        <dl className="grid gap-2 text-sm sm:grid-cols-2">
          <Info label="Name" value={cart.customer.name} />
          <Info label="Email" value={cart.customer.email} />
          <Info label="Country" value={cart.customer.countryCode} />
          <Info label="Language" value={cart.customer.language} />
          <Info label="Currency" value={cart.customer.currency} />
          <Info label="Cart currency" value={cart.currency} />
        </dl>
      </section>

      <section className="overflow-x-auto rounded-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="border-b border-zinc-200 px-4 py-3 text-xs font-medium uppercase tracking-wide text-zinc-500 dark:border-zinc-800">
          Items
        </h2>
        {cart.items.length === 0 ? (
          <p className="px-4 py-6 text-sm text-zinc-600 dark:text-zinc-400">
            This cart has no items.
          </p>
        ) : (
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-xs font-medium uppercase tracking-wide text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
              <tr>
                <th className="px-4 py-2.5">Product</th>
                <th className="px-4 py-2.5">Qty</th>
                <th className="px-4 py-2.5">Unit price</th>
                <th className="px-4 py-2.5">Line total</th>
              </tr>
            </thead>
            <tbody>
              {cart.items.map((item) => (
                <tr
                  key={item.id}
                  className="border-t border-zinc-100 dark:border-zinc-800"
                >
                  <td className="px-4 py-2.5 text-zinc-900 dark:text-zinc-50">
                    {item.productName}
                  </td>
                  <td className="px-4 py-2.5 tabular-nums text-zinc-700 dark:text-zinc-300">
                    {item.quantity}
                  </td>
                  <td className="px-4 py-2.5 tabular-nums text-zinc-700 dark:text-zinc-300">
                    {formatMoney(item.unitPrice, cart.currency)}
                  </td>
                  <td className="px-4 py-2.5 tabular-nums text-zinc-700 dark:text-zinc-300">
                    {formatMoney(item.lineTotal, cart.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-zinc-200 dark:border-zinc-700">
                <td
                  colSpan={3}
                  className="px-4 py-2.5 text-right text-sm font-medium text-zinc-600 dark:text-zinc-400"
                >
                  Total
                </td>
                <td className="px-4 py-2.5 tabular-nums text-sm font-medium text-zinc-900 dark:text-zinc-50">
                  {formatMoney(cart.value, cart.currency)}
                </td>
              </tr>
              <tr>
                <td
                  colSpan={3}
                  className="px-4 py-2.5 text-right text-sm font-medium text-zinc-600 dark:text-zinc-400"
                >
                  Total (EUR)
                </td>
                <td className="px-4 py-2.5 tabular-nums text-sm font-medium text-zinc-900 dark:text-zinc-50">
                  {formatMoney(cart.valueEur, "EUR")}
                </td>
              </tr>
            </tfoot>
          </table>
        )}
      </section>

      <DraftPanel
        cartId={cart.id}
        latestDraft={
          cart.drafts[0]
            ? {
                id: cart.drafts[0].id,
                subject: cart.drafts[0].subject,
                body: cart.drafts[0].body,
                language: cart.drafts[0].language,
                status: cart.drafts[0].status,
                approvedAt: cart.drafts[0].approvedAt,
              }
            : null
        }
      />

      <section className="overflow-x-auto rounded-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="border-b border-zinc-200 px-4 py-3 text-xs font-medium uppercase tracking-wide text-zinc-500 dark:border-zinc-800">
          Email drafts
        </h2>
        {cart.drafts.length === 0 ? (
          <p className="px-4 py-6 text-sm text-zinc-600 dark:text-zinc-400">
            No email drafts yet.
          </p>
        ) : (
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-xs font-medium uppercase tracking-wide text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
              <tr>
                <th className="px-4 py-2.5">Subject</th>
                <th className="px-4 py-2.5">Language</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5">Created</th>
              </tr>
            </thead>
            <tbody>
              {cart.drafts.map((draft) => (
                <tr
                  key={draft.id}
                  className="border-t border-zinc-100 dark:border-zinc-800"
                >
                  <td className="px-4 py-2.5 text-zinc-900 dark:text-zinc-50">
                    {draft.subject}
                  </td>
                  <td className="px-4 py-2.5 text-zinc-700 dark:text-zinc-300">
                    {draft.language}
                  </td>
                  <td className="px-4 py-2.5 text-zinc-700 dark:text-zinc-300">
                    {draft.status}
                  </td>
                  <td className="px-4 py-2.5 text-zinc-700 dark:text-zinc-300">
                    {formatAbandonedAt(draft.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-zinc-500">{label}</dt>
      <dd className="text-zinc-900 dark:text-zinc-50">{value}</dd>
    </div>
  );
}
