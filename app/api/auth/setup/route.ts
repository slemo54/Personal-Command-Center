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
    return new NextResponse(null, {
      status: 303,
      headers: { Location: "/setup?error=invalid" },
    });
  }

  const store = getAuthStore();
  const result = await setupFirstUser({ store, ...parsed.data });
  if (!result.ok) {
    return new NextResponse(null, {
      status: 303,
      headers: { Location: "/login?error=already_setup" },
    });
  }

  const response = new NextResponse(null, {
    status: 303,
    headers: { Location: "/dashboard" },
  });
  response.cookies.set(SESSION_COOKIE_NAME, result.token, getSessionCookieOptions());
  return response;
}


