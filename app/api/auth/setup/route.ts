import { NextResponse } from "next/server";
import { z } from "zod";

import { getAuthStore } from "@/lib/auth/store";
import { setupFirstUser } from "@/lib/auth/service";
import {
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
} from "@/lib/auth/sessionCookies";

const SetupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(10),
});

export async function POST(request: Request) {
  const form = await request.formData();
  const parsed = SetupSchema.safeParse({
    email: form.get("email"),
    password: form.get("password"),
  });

  if (!parsed.success) {
    return NextResponse.redirect(new URL("/setup?error=invalid", request.url));
  }

  const store = getAuthStore();
  const result = await setupFirstUser({ store, ...parsed.data });
  if (!result.ok) {
    return NextResponse.redirect(
      new URL("/login?error=already_setup", request.url),
    );
  }

  const response = NextResponse.redirect(new URL("/dashboard", request.url));
  response.cookies.set(SESSION_COOKIE_NAME, result.token, getSessionCookieOptions());
  return response;
}


