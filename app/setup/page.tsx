import Link from "next/link";
import { redirect } from "next/navigation";

import { getAuthStore } from "@/lib/auth/store";

export const dynamic = "force-dynamic";

export default async function SetupPage(props: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const store = getAuthStore();
  const userCount = await store.getUserCount();

  if (userCount > 0) {
    redirect("/login?error=already_setup");
  }

  const searchParams = (await props.searchParams) ?? {};
  const error = typeof searchParams.error === "string" ? searchParams.error : "";

  return (
    <div className="min-h-dvh bg-background text-foreground p-6 flex items-center justify-center">
      <div className="w-full max-w-sm space-y-6">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">
            Setup iniziale
          </h1>
          <p className="text-sm text-foreground/70">
            Crea l’utente admin (solo la prima volta).
          </p>
        </header>

        {error ? (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm">
            Setup fallito: {error}
          </div>
        ) : null}

        <form
          className="space-y-3"
          action="/api/auth/setup"
          method="post"
          autoComplete="off"
        >
          <label className="block space-y-1">
            <span className="text-sm font-medium">Email</span>
            <input
              className="w-full rounded-lg border border-black/10 dark:border-white/15 bg-transparent px-3 py-2"
              type="email"
              name="email"
              required
            />
          </label>

          <label className="block space-y-1">
            <span className="text-sm font-medium">Password</span>
            <input
              className="w-full rounded-lg border border-black/10 dark:border-white/15 bg-transparent px-3 py-2"
              type="password"
              name="password"
              minLength={10}
              required
            />
          </label>

          <button
            className="w-full rounded-lg bg-foreground text-background py-2 font-medium"
            type="submit"
          >
            Crea utente
          </button>

          <div className="rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-3 text-sm">
            <p className="font-medium">Utente predefinito:</p>
            <p>Email: <code>admin@mjs.local</code></p>
            <p>Password: <code>admin123456</code></p>
          </div>
        </form>

        <div className="text-sm text-foreground/70">
          Hai già configurato? <Link href="/login">Vai al login</Link>
        </div>
      </div>
    </div>
  );
}


