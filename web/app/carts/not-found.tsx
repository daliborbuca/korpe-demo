import Link from "next/link";
import { CARTS_PATH } from "@/lib/auth/paths";

export default function CartsNotFound() {
  return (
    <main className="px-6 py-8">
      <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
        Cart not found
      </h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        This cart does not exist or the id is invalid.
      </p>
      <p className="mt-4">
        <Link
          href={CARTS_PATH}
          className="text-sm font-medium text-zinc-800 underline underline-offset-2 dark:text-zinc-200"
        >
          Back to carts
        </Link>
      </p>
    </main>
  );
}
