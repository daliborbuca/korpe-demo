import Link from "next/link";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getReviewDetail } from "@/lib/reviews/data";
import { formatAbandonedAt } from "@/lib/carts/format";
import { ReplyPanel } from "./reply-panel";

export const maxDuration = 60;

export const metadata = {
  title: "Review",
};

export default function ReviewDetailPage({
  params,
}: PageProps<"/reviews/[id]">) {
  return (
    <main className="px-6 py-6">
      <p className="mb-4">
        <Link
          href="/reviews"
          className="text-sm text-zinc-600 underline underline-offset-2 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          ← Reviews
        </Link>
      </p>
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading review…</p>}>
        <ReviewDetail params={params} />
      </Suspense>
    </main>
  );
}

async function ReviewDetail({
  params,
}: Pick<PageProps<"/reviews/[id]">, "params">) {
  await io();
  const { id } = await params;
  const review = await getReviewDetail(id);
  if (!review) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          {review.productName ?? "Product review"}
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          {formatAbandonedAt(review.createdAt)} · {review.language} · {review.rating}/5
        </p>
      </div>
      <section className="rounded-md border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="mb-3 text-xs font-medium uppercase tracking-wide text-zinc-500">
          Customer review
        </h2>
        <p className="whitespace-pre-wrap text-sm text-zinc-900 dark:text-zinc-50">
          {review.body}
        </p>
      </section>
      <ReplyPanel
        reviewId={review.id}
        category={review.category}
        replyBody={review.replyBody}
        replyStatus={review.replyStatus}
        replyApprovedAt={review.replyApprovedAt}
      />
    </div>
  );
}
