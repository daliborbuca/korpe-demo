import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="w-full max-w-sm rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <h1 className="mb-1 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
          Korpe
        </h1>
        <p className="mb-6 text-sm text-zinc-600 dark:text-zinc-400">
          Internal support tool. Sign in with a magic link.
        </p>
        <LoginForm />
      </div>
    </main>
  );
}
