import { LogoutButton } from "@/components/logout-button";

export default function CartsPage() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between border-b border-zinc-200 px-6 py-3 dark:border-zinc-800">
        <p className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
          Korpe
        </p>
        <LogoutButton />
      </header>
      <main className="px-6 py-8">
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
          Carts
        </h1>
      </main>
    </div>
  );
}
