import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { getAuthStore } from "@/lib/auth/store";
import { SESSION_COOKIE_NAME } from "@/lib/auth/sessionCookies";
import type { SessionToken } from "@/lib/auth/types";

export async function POST() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (token) {
    const store = getAuthStore();
    await store.deleteSessionByToken(token as SessionToken);
  }

  const response = new NextResponse(null, {
    status: 303,
    headers: { Location: "/login" },
  });
  response.cookies.delete(SESSION_COOKIE_NAME);
  return response;
}


