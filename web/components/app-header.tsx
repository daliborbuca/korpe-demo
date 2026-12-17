import Link from "next/link";
import { LogoutButton } from "@/components/logout-button";

export function AppHeader() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-zinc-200 bg-white px-4 py-3 sm:px-6 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1 sm:gap-6">
        <p className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Korpe
        </p>
        <nav className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm sm:gap-4">
          <Link
            href="/carts"
            className="font-medium text-zinc-800 hover:text-zinc-950 dark:text-zinc-200 dark:hover:text-white"
          >
            Carts
          </Link>
          <Link
            href="/reviews"
            className="font-medium text-zinc-800 hover:text-zinc-950 dark:text-zinc-200 dark:hover:text-white"
          >
            Reviews
          </Link>
          <Link
            href="/dashboard"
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
