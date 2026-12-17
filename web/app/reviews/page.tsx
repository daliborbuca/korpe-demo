import Link from "next/link";
import { io } from "next/cache";
import { Suspense } from "react";
import { getReviewList } from "@/lib/reviews/data";
import { replyStatusLabel } from "@/lib/reviews/reply-status";

export const metadata = {
  title: "Reviews",
};

export default function ReviewsPage() {
  return (
    <main className="px-4 py-6 sm:px-6">
      <div className="mb-5">
        <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          Reviews
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Classify a review and draft a reply in the customer language.
        </p>
      </div>
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading reviews…</p>}>
        <ReviewsTable />
      </Suspense>
    </main>
  );
}

async function ReviewsTable() {
  await io();
  const { reviews, error } = await getReviewList();

  if (error) {
    return (
      <p className="text-sm text-red-700 dark:text-red-400">
        Could not load reviews. Try again.
      </p>
    );
  }

  if (reviews.length === 0) {
    return (
      <p className="rounded-md border border-zinc-200 bg-white px-4 py-8 text-center text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
        No reviews yet.
      </p>
    );
  }

  return (
    <div>
      <ul className="flex flex-col gap-3 sm:hidden">
        {reviews.map((review) => (
          <li key={review.id}>
            <Link
              href={`/reviews/${review.id}`}
              className="block rounded-md border border-zinc-200 bg-white p-4 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800/60"
            >
              <p className="text-sm break-words text-zinc-900 dark:text-zinc-50">
                {reviewPreview(review.body)}
              </p>
              <div className="mt-2 flex items-center justify-between gap-3">
                <p className="min-w-0 text-sm text-zinc-600 dark:text-zinc-400">
                  {review.language.toUpperCase()}
                  {" · "}
                  <span className="tabular-nums">{review.rating}/5</span>
                  {" · "}
                  {reviewCategoryLabel(review.category)}
                </p>
                <ReplyStatusBadge status={review.replyStatus} />
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <div className="hidden overflow-x-auto rounded-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 sm:block">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-zinc-200 bg-zinc-50 text-xs font-medium uppercase tracking-wide text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
            <tr>
              <th className="px-4 py-2.5">Review</th>
              <th className="px-4 py-2.5">Language</th>
              <th className="px-4 py-2.5">Rating</th>
              <th className="px-4 py-2.5">Category</th>
              <th className="px-4 py-2.5">Reply</th>
            </tr>
          </thead>
          <tbody>
            {reviews.map((review) => (
              <tr
                key={review.id}
                className="border-t border-zinc-100 dark:border-zinc-800"
              >
                <td className="px-4 py-2.5">
                  <Link
                    href={`/reviews/${review.id}`}
                    className="text-zinc-900 underline-offset-2 hover:underline dark:text-zinc-50"
                  >
                    {reviewPreview(review.body)}
                  </Link>
                </td>
                <td className="px-4 py-2.5 text-zinc-700 dark:text-zinc-300">
                  {review.language}
                </td>
                <td className="px-4 py-2.5 tabular-nums text-zinc-700 dark:text-zinc-300">
                  {review.rating}
                </td>
                <td className="px-4 py-2.5 text-zinc-700 dark:text-zinc-300">
                  {review.category ?? "—"}
                </td>
                <td className="px-4 py-2.5">
                  <ReplyStatusBadge status={review.replyStatus} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function reviewPreview(body: string): string {
  return body.length > 80 ? `${body.slice(0, 80)}…` : body;
}

function reviewCategoryLabel(category: string | null): string {
  if (!category) return "Not classified";
  return category.charAt(0).toUpperCase() + category.slice(1);
}

function ReplyStatusBadge({ status }: { status: string | null }) {
  const label = replyStatusLabel(status);
  if (label === "—") {
    return <span className="text-sm text-zinc-500">{label}</span>;
  }
  const approved = status === "approved";
  const rejected = status === "rejected";
  return (
    <span
      className={
        approved
          ? "inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
          : rejected
            ? "inline-flex rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
            : "inline-flex rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-950 dark:text-amber-300"
      }
    >
      {label}
    </span>
  );
}
