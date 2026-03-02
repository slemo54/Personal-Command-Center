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
  try {
    const form = await request.formData();
    const email = form.get("email");
    const password = form.get("password");
    
    console.log("Login attempt:", { email });

    const parsed = LoginSchema.safeParse({ email, password });

    if (!parsed.success) {
      console.log("Login validation failed:", parsed.error);
      return new NextResponse(null, {
        status: 303,
        headers: { Location: "/login?error=invalid" },
      });
    }

    const store = getAuthStore();
    const userCount = await store.getUserCount();
    console.log("User count:", userCount);
    
    const result = await loginWithPassword({ store, ...parsed.data });
    console.log("Login result:", result.ok ? "success" : result.code);
    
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
  } catch (error) {
    console.error("Login error:", error);
    return new NextResponse(null, {
      status: 303,
      headers: { Location: "/login?error=server_error" },
    });
  }
}
