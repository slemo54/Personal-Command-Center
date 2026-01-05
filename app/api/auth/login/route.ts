import { NextResponse } from "next/server";
import { z } from "zod";

import { getAuthStore } from "@/lib/auth/store";
import { loginWithPassword } from "@/lib/auth/service";
import {
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
} from "@/lib/auth/sessionCookies";

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  const form = await request.formData();
  const parsed = LoginSchema.safeParse({
    email: form.get("email"),
    password: form.get("password"),
  });

  if (!parsed.success) {
    return new NextResponse(null, {
      status: 303,
      headers: { Location: "/login?error=invalid" },
    });
  }

  const store = getAuthStore();
  const result = await loginWithPassword({ store, ...parsed.data });
  if (!result.ok) {
    return new NextResponse(null, {
      status: 303,
      headers: { Location: "/login?error=invalid_credentials" },
    });
  }

  const response = new NextResponse(null, {
    status: 303,
    headers: { Location: "/dashboard" },
  });
  response.cookies.set(SESSION_COOKIE_NAME, result.token, getSessionCookieOptions());
  return response;
}


