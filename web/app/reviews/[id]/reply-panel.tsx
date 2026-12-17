"use client";

import { useActionState } from "react";
import { formatAbandonedAt } from "@/lib/carts/format";
import {
  approveReviewReply,
  generateReviewReply,
  rejectReviewReply,
  saveReviewReply,
  type ReviewActionState,
} from "@/lib/reviews/actions";
import {
  canGenerateReviewReply,
  replyStatusLabel,
} from "@/lib/reviews/reply-status";

const idle: ReviewActionState = { ok: false, error: null };

const fieldClass =
  "rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50";
const readOnlyClass =
  "rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50";

function StatusMessage({ state }: { state: ReviewActionState }) {
  if (state.error) {
    return (
      <p className="text-sm text-red-700 dark:text-red-400" role="alert">
        {state.error}
      </p>
    );
  }
  if (state.ok && state.saved) {
    return (
      <p className="text-sm text-emerald-700 dark:text-emerald-400">Draft saved.</p>
    );
  }
  if (state.ok && state.decided === "approved") {
    return (
      <p className="text-sm text-emerald-700 dark:text-emerald-400">
        Reply approved. Nothing was posted publicly.
      </p>
    );
  }
  if (state.ok && state.decided === "rejected") {
    return (
      <p className="text-sm text-emerald-700 dark:text-emerald-400">Reply rejected.</p>
    );
  }
  return null;
}

function statusLine(
  category: string | null,
  replyStatus: string | null,
  replyApprovedAt: string | null,
): string {
  const parts = [`Category: ${category ?? "—"}`];
  if (replyStatus) {
    parts.push(replyStatusLabel(replyStatus));
  }
  if (replyStatus === "approved" && replyApprovedAt) {
    parts.push(formatAbandonedAt(replyApprovedAt));
  }
  return parts.join(" · ");
}

export function ReplyPanel({
  reviewId,
  category,
  replyBody,
  replyStatus,
  replyApprovedAt,
}: {
  reviewId: string;
  category: string | null;
  replyBody: string | null;
  replyStatus: string | null;
  replyApprovedAt: string | null;
}) {
  const [generateState, generateAction, generating] = useActionState(
    generateReviewReply,
    idle,
  );
  const [saveState, saveAction, saving] = useActionState(saveReviewReply, idle);
  const [approveState, approveAction, approving] = useActionState(
    approveReviewReply,
    idle,
  );
  const [rejectState, rejectAction, rejecting] = useActionState(
    rejectReviewReply,
    idle,
  );
  const editable = replyStatus === "draft";
  const busy = generating || saving || approving || rejecting;
  const showGenerate = canGenerateReviewReply(replyStatus);

  return (
    <section className="rounded-md border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xs font-medium uppercase tracking-wide text-zinc-500">
          Reply draft
        </h2>
        {showGenerate ? (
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
        ) : null}
      </div>
      <p className="mb-3 text-sm text-zinc-600 dark:text-zinc-400">
        Claude classifies the review and proposes a reply in the same language.
        Nothing is posted publicly.
      </p>
      <p className="mb-3 text-sm text-zinc-700 dark:text-zinc-300">
        {statusLine(category, replyStatus, replyApprovedAt)}
      </p>
      <StatusMessage state={generateState} />
      <StatusMessage state={approveState} />
      <StatusMessage state={rejectState} />
      {editable ? (
        <form
          key={replyBody ?? "empty"}
          action={saveAction}
          className="mt-3 flex flex-col gap-3"
        >
          <input type="hidden" name="reviewId" value={reviewId} />
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-xs text-zinc-500">Reply</span>
            <textarea
              name="body"
              defaultValue={replyBody ?? ""}
              required
              rows={8}
              className={fieldClass}
            />
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={busy}
              className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm text-zinc-800 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              {saving ? "Saving…" : "Save draft"}
            </button>
            <button
              type="submit"
              formAction={approveAction}
              disabled={busy}
              className="rounded-md bg-emerald-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {approving ? "Updating…" : "Approve"}
            </button>
            <button
              type="submit"
              formAction={rejectAction}
              disabled={busy}
              className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm text-zinc-800 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              Reject
            </button>
            <StatusMessage state={saveState} />
          </div>
        </form>
      ) : replyBody ? (
        <label className="mt-3 flex flex-col gap-1 text-sm">
          <span className="text-xs text-zinc-500">Reply</span>
          <textarea
            readOnly
            value={replyBody}
            rows={8}
            className={readOnlyClass}
          />
        </label>
      ) : (
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          No draft yet. Generate one to review it here.
        </p>
      )}
    </section>
  );
}
