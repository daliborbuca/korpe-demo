import { io } from "next/cache";
import { Suspense } from "react";
import { formatAbandonedAt } from "@/lib/carts/format";
import { getDashboardStats } from "@/lib/dashboard/data";
import { formatPurposeLabel } from "@/lib/llm/purpose";
import { formatMoney } from "@/lib/money";

export const metadata = {
  title: "Dashboard",
};

export default function DashboardPage() {
  return (
    <main className="px-4 py-6 sm:px-6">
      <div className="mb-5">
        <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Contacted carts, approved emails, approved replies, and model spend.
        </p>
      </div>
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading dashboard…</p>}>
        <DashboardBody />
      </Suspense>
    </main>
  );
}

async function DashboardBody() {
  await io();
  const result = await getDashboardStats();
  if (result.error || !result.stats) {
    return (
      <p className="text-sm text-red-700 dark:text-red-400">
        Could not load dashboard. Try again.
      </p>
    );
  }

  const { stats } = result;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <Stat label="Contacted carts" value={String(stats.contactedCarts)} />
        <Stat label="Approved emails" value={String(stats.approvedEmails)} />
        <Stat label="Approved replies" value={String(stats.approvedReplies)} />
        <Stat
          label="Contacted cart value"
          value={formatMoney(stats.contactedValueEur, "EUR")}
        />
        <Stat
          label="Model cost"
          value={formatUsd(stats.modelCostUsd)}
        />
      </div>

      <section>
        <h2 className="mb-3 text-xs font-medium uppercase tracking-wide text-zinc-500">
          Model calls
        </h2>
        {stats.calls.length === 0 ? (
          <p className="rounded-md border border-zinc-200 bg-white px-4 py-6 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
            No model calls yet.
          </p>
        ) : (
          <>
            <ul className="flex flex-col gap-3 sm:hidden">
              {stats.calls.map((call) => (
                <li
                  key={call.id}
                  className="rounded-md border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="min-w-0 text-sm text-zinc-700 dark:text-zinc-300">
                      {formatAbandonedAt(call.createdAt)}
                    </p>
                    <p className="shrink-0 text-sm tabular-nums text-zinc-800 dark:text-zinc-200">
                      {formatUsd(call.costUsd)}
                    </p>
                  </div>
                  <p className="mt-2 text-sm text-zinc-800 dark:text-zinc-200">
                    {formatPurposeLabel(call.purpose)}
                  </p>
                  <p className="mt-1 text-sm break-all text-zinc-600 dark:text-zinc-400">
                    {call.model}
                  </p>
                  <p className="mt-2 text-sm tabular-nums text-zinc-600 dark:text-zinc-400">
                    {call.inputTokens} in / {call.outputTokens} out tokens
                  </p>
                </li>
              ))}
            </ul>
            <div className="hidden overflow-x-auto rounded-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 sm:block">
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-zinc-200 bg-zinc-50 text-xs font-medium uppercase tracking-wide text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                  <tr>
                    <th className="px-4 py-2.5">When</th>
                    <th className="px-4 py-2.5">Purpose</th>
                    <th className="px-4 py-2.5">Model</th>
                    <th className="px-4 py-2.5">Tokens</th>
                    <th className="px-4 py-2.5">Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.calls.map((call) => (
                    <tr
                      key={call.id}
                      className="border-t border-zinc-100 dark:border-zinc-800"
                    >
                      <td className="px-4 py-2.5 text-zinc-700 dark:text-zinc-300">
                        {formatAbandonedAt(call.createdAt)}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs text-zinc-800 dark:text-zinc-200">
                        {call.purpose}
                      </td>
                      <td className="px-4 py-2.5 text-zinc-700 dark:text-zinc-300">
                        {call.model}
                      </td>
                      <td className="px-4 py-2.5 tabular-nums text-zinc-700 dark:text-zinc-300">
                        {call.inputTokens} / {call.outputTokens}
                      </td>
                      <td className="px-4 py-2.5 tabular-nums text-zinc-700 dark:text-zinc-300">
                        {formatUsd(call.costUsd)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-md border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
        {label}
      </p>
      <p className="mt-2 text-xl font-semibold break-words tabular-nums text-zinc-900 dark:text-zinc-50">
        {value}
      </p>
    </div>
  );
}

function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 6,
  }).format(amount);
}
