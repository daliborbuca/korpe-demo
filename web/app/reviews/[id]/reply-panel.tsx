"use client";

import { useActionState } from "react";
import {
  decideReviewReply,
  generateReviewReply,
  type ReviewActionState,
} from "@/lib/reviews/actions";

const idle: ReviewActionState = { ok: false, error: null };

function StatusMessage({ state }: { state: ReviewActionState }) {
  if (state.error) {
    return (
      <p className="text-sm text-red-700 dark:text-red-400" role="alert">
        {state.error}
      </p>
    );
  }
  if (state.ok && state.decided === "approved") {
    return (
      <p className="text-sm text-emerald-700 dark:text-emerald-400">
        Classification kept. Reply text is not stored in the database yet.
      </p>
    );
  }
  if (state.ok && state.decided === "rejected") {
    return (
      <p className="text-sm text-emerald-700 dark:text-emerald-400">
        Classification cleared.
      </p>
    );
  }
  if (state.ok && state.reply) {
    return (
      <p className="text-sm text-emerald-700 dark:text-emerald-400">
        Reply drafted. Category saved as {state.category}.
      </p>
    );
  }
  return null;
}

export function ReplyPanel({
  reviewId,
  category,
}: {
  reviewId: string;
  category: string | null;
}) {
  const [generateState, generateAction, generating] = useActionState(
    generateReviewReply,
    idle,
  );
  const [decideState, decideAction, deciding] = useActionState(
    decideReviewReply,
    idle,
  );
  const busy = generating || deciding;
  const reply = generateState.ok ? generateState.reply : undefined;
  const replyCategory = generateState.category ?? category;

  return (
    <section className="rounded-md border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xs font-medium uppercase tracking-wide text-zinc-500">
          Reply draft
        </h2>
        <form action={generateAction}>
          <input type="hidden" name="reviewId" value={reviewId} />
          <button
            type="submit"
            disabled={busy}
            className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
          >
            {generating ? "Generating…" : "Generate reply"}
          </button>
        </form>
      </div>
      <p className="mb-3 text-sm text-zinc-600 dark:text-zinc-400">
        Claude classifies the review and proposes a reply in the same language.
        Nothing is posted publicly.
      </p>
      <p className="mb-3 text-sm text-zinc-700 dark:text-zinc-300">
        Category: {replyCategory ?? "—"}
      </p>
      <StatusMessage state={generateState} />
      <StatusMessage state={decideState} />
      {reply ? (
        <label className="mt-3 flex flex-col gap-1 text-sm">
          <span className="text-xs text-zinc-500">Proposed reply</span>
          <textarea
            readOnly
            value={reply}
            rows={8}
            className="rounded-md border border-zinc-300 bg-zinc-50 px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
          />
        </label>
      ) : (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Generate a reply to review it here. The text is shown after generation;
          only the category is saved in the current schema.
        </p>
      )}
      <form action={decideAction} className="mt-4 flex flex-wrap items-center gap-3">
        <input type="hidden" name="reviewId" value={reviewId} />
        <button
          type="submit"
          name="decision"
          value="approve"
          disabled={busy}
          className="rounded-md bg-emerald-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Approve
        </button>
        <button
          type="submit"
          name="decision"
          value="reject"
          disabled={busy}
          className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm text-zinc-800 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-800"
        >
          Reject
        </button>
      </form>
    </section>
  );
}
