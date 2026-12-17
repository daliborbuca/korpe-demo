import Link from "next/link";
import { io } from "next/cache";
import { Suspense } from "react";
import { getReviewList } from "@/lib/reviews/data";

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
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                {review.language.toUpperCase()}
                {" · "}
                <span className="tabular-nums">{review.rating}/5</span>
                {" · "}
                {reviewCategoryLabel(review.category)}
              </p>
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
