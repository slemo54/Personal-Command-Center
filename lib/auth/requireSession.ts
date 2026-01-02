import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { getAuthStore } from "./store";
import { SESSION_COOKIE_NAME } from "./sessionCookies";
import type { Session, SessionToken } from "./types";

export async function requireSession(): Promise<Session> {
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  if (!token) redirect("/login");

  const store = getAuthStore();
  const session = await store.findSessionByToken(token as SessionToken);
  if (!session) redirect("/login?error=session");

  return session;
}


