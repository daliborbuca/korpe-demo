"use client";

import { useActionState } from "react";
import {
  decideDraft,
  generateDraft,
  saveDraft,
  type DraftActionState,
} from "@/lib/carts/actions";

export type EditableDraft = {
  id: string;
  subject: string;
  body: string;
  language: string;
  status: string;
};

const idle: DraftActionState = { ok: false, error: null };

function StatusMessage({ state }: { state: DraftActionState }) {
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
        Draft approved. The cart is marked contacted. Nothing was sent.
      </p>
    );
  }
  if (state.ok && state.decided === "rejected") {
    return (
      <p className="text-sm text-emerald-700 dark:text-emerald-400">Draft rejected.</p>
    );
  }
  return null;
}

export function DraftPanel({
  cartId,
  latestDraft,
}: {
  cartId: string;
  latestDraft: EditableDraft | null;
}) {
  const [generateState, generateAction, generating] = useActionState(
    generateDraft,
    idle,
  );
  const [saveState, saveAction, saving] = useActionState(saveDraft, idle);
  const [decideState, decideAction, deciding] = useActionState(decideDraft, idle);
  const editable = latestDraft?.status === "draft" ? latestDraft : null;
  const busy = generating || saving || deciding;

  return (
    <section className="rounded-md border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xs font-medium uppercase tracking-wide text-zinc-500">
          Email draft
        </h2>
        <form action={generateAction}>
          <input type="hidden" name="cartId" value={cartId} />
          <button
            type="submit"
            disabled={busy}
            className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
          >
            {generating ? "Generating…" : "Generate draft"}
          </button>
        </form>
      </div>
      <p className="mb-3 text-sm text-zinc-600 dark:text-zinc-400">
        The model writes a short personal email in the customer language. Nothing
        is sent to the customer.
      </p>
      <StatusMessage state={generateState} />
      <StatusMessage state={decideState} />
      {editable ? (
        <div className="mt-3 flex flex-col gap-3">
        <form key={editable.id} action={saveAction} className="flex flex-col gap-3">
          <input type="hidden" name="draftId" value={editable.id} />
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-xs text-zinc-500">Subject</span>
            <input
              name="subject"
              defaultValue={editable.subject}
              required
              className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-xs text-zinc-500">
              Body ({editable.language})
            </span>
            <textarea
              name="body"
              defaultValue={editable.body}
              required
              rows={10}
              className="rounded-md border border-zinc-300 bg-white px-3 py-2 font-sans text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
            />
          </label>
          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={busy}
              className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm text-zinc-800 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              {saving ? "Saving…" : "Save draft"}
            </button>
            <StatusMessage state={saveState} />
          </div>
        </form>
        <form action={decideAction} className="flex flex-wrap items-center gap-3">
          <input type="hidden" name="draftId" value={editable.id} />
          <button
            type="submit"
            name="decision"
            value="approve"
            disabled={busy}
            className="rounded-md bg-emerald-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {deciding ? "Updating…" : "Approve"}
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
        </div>
      ) : (
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          {latestDraft
            ? "The latest email is no longer a draft. Generate a new one to edit."
            : "No draft yet. Generate one to review it here."}
        </p>
      )}
    </section>
  );
}
