import Link from "next/link";
import { REVIEWS_PATH } from "@/lib/auth/paths";

export default function ReviewNotFound() {
  return (
    <main className="px-6 py-16">
      <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
        Review not found
      </h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        That review does not exist or you cannot open it.
      </p>
      <p className="mt-4">
        <Link
          href={REVIEWS_PATH}
          className="text-sm text-zinc-700 underline underline-offset-2 dark:text-zinc-300"
        >
          ← Reviews
        </Link>
      </p>
    </main>
  );
}
