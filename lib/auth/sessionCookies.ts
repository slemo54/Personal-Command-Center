export const SESSION_COOKIE_NAME = "pcc_session";

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: true, // Always secure for Vercel HTTPS
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  };
}


