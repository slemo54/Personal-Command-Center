import Link from "next/link";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";

import { getAuthStore } from "@/lib/auth/store";
import { SESSION_COOKIE_NAME } from "@/lib/auth/sessionCookies";
import type { SessionToken } from "@/lib/auth/types";

export const dynamic = "force-dynamic";

export default async function LoginPage(props: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const store = getAuthStore();
  const userCount = await store.getUserCount();

  if (userCount === 0) {
    redirect("/setup");
  }

  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  if (token) {
    const session = await store.findSessionByToken(token as SessionToken);
    if (session) {
      redirect("/dashboard");
    }
  }

  const searchParams = (await props.searchParams) ?? {};
  const error = typeof searchParams.error === "string" ? searchParams.error : "";

  return (
    <div className="min-h-dvh bg-background text-foreground p-6 flex items-center justify-center">
      <div className="w-full max-w-sm space-y-6">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">Login</h1>
          <p className="text-sm text-foreground/70">Entra nel tuo brain.</p>
        </header>

        {error ? (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm">
            Login fallito: {error}
          </div>
        ) : null}

        <form
          className="space-y-3"
          action="/api/auth/login"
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
              required
            />
          </label>

          <button
            className="w-full rounded-lg bg-foreground text-background py-2 font-medium"
            type="submit"
          >
            Entra
          </button>
        </form>

        <div className="text-sm text-foreground/70">
          Hai problemi? <Link href="/setup">Setup</Link>
        </div>
      </div>
    </div>
  );
}


