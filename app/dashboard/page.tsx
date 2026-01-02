import { redirect } from "next/navigation";
import { cookies } from "next/headers";

import { getAuthStore } from "@/lib/auth/store";
import { SESSION_COOKIE_NAME } from "@/lib/auth/sessionCookies";
import type { SessionToken } from "@/lib/auth/types";

export default async function DashboardPage() {
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  if (!token) redirect("/login");

  const store = getAuthStore();
  const session = await store.findSessionByToken(token as SessionToken);
  if (!session) redirect("/login?error=session");

  return (
    <div className="min-h-dvh bg-background text-foreground p-6">
      <div className="mx-auto max-w-xl space-y-6">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <form action="/api/auth/logout" method="post">
            <button
              className="rounded-lg border border-black/10 dark:border-white/15 px-3 py-1.5 text-sm"
              type="submit"
            >
              Logout
            </button>
          </form>
        </header>

        <div className="rounded-xl border border-black/10 dark:border-white/15 p-4">
          MVP in arrivo: quick capture + feed.
        </div>
      </div>
    </div>
  );
}


