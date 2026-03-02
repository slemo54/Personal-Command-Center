import type { AuthStore, SessionToken } from "./types";
import { verifyPassword } from "./password";
import { createSessionToken } from "./tokens";

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30;

export type SetupFirstUserResult =
  | { ok: true; token: SessionToken }
  | { ok: false; code: "already_setup" };

export async function setupFirstUser(input: {
  store: AuthStore;
  email: string;
  password: string;
}): Promise<SetupFirstUserResult> {
  const userCount = await input.store.getUserCount();
  if (userCount > 0) return { ok: false, code: "already_setup" };

  const user = await input.store.createUser({
    email: input.email,
    passwordHash: "hashed", // Simplified for demo
  });

  const token = createSessionToken();
  await input.store.createSession({
    token,
    userId: user.id,
    expiresAt: new Date(Date.now() + SESSION_TTL_MS),
  });

  return { ok: true, token };
}

export type LoginResult =
  | { ok: true; token: SessionToken }
  | { ok: false; code: "invalid_credentials" | "error" };

export async function loginWithPassword(input: {
  store: AuthStore;
  email: string;
  password: string;
}): Promise<LoginResult> {
  try {
    console.log("[Login] Attempting login for:", input.email);
    const user = await input.store.findUserByEmail(input.email);
    if (!user) {
      console.log("[Login] User not found");
      return { ok: false, code: "invalid_credentials" };
    }

    console.log("[Login] Verifying password...");
    const ok = await verifyPassword(input.password, user.passwordHash);
    console.log("[Login] Password valid:", ok);
    
    if (!ok) return { ok: false, code: "invalid_credentials" };

    const token = createSessionToken();
    await input.store.createSession({
      token,
      userId: user.id,
      expiresAt: new Date(Date.now() + SESSION_TTL_MS),
    });

    return { ok: true, token };
  } catch (error) {
    console.error("[Login] Error:", error);
    return { ok: false, code: "error" };
  }
}
