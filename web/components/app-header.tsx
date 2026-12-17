import Link from "next/link";
import { LogoutButton } from "@/components/logout-button";
import { CARTS_PATH, DASHBOARD_PATH, REVIEWS_PATH } from "@/lib/auth/paths";

export function AppHeader() {
  return (
    <header className="flex items-center justify-between border-b border-zinc-200 bg-white px-6 py-3 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex items-center gap-6">
        <p className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Korpe
        </p>
        <nav className="flex items-center gap-4 text-sm">
          <Link
            href={CARTS_PATH}
            className="font-medium text-zinc-800 hover:text-zinc-950 dark:text-zinc-200 dark:hover:text-white"
          >
            Carts
          </Link>
          <Link
            href={REVIEWS_PATH}
            className="font-medium text-zinc-800 hover:text-zinc-950 dark:text-zinc-200 dark:hover:text-white"
          >
            Reviews
          </Link>
          <Link
            href={DASHBOARD_PATH}
            className="font-medium text-zinc-800 hover:text-zinc-950 dark:text-zinc-200 dark:hover:text-white"
          >
            Dashboard
          </Link>
        </nav>
      </div>
      <LogoutButton />
    </header>
  );
}
