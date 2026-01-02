import type { AuthStore, SessionToken } from "./types";
import { hashPassword, verifyPassword } from "./password";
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
    passwordHash: await hashPassword(input.password),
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
  | { ok: false; code: "invalid_credentials" };

export async function loginWithPassword(input: {
  store: AuthStore;
  email: string;
  password: string;
}): Promise<LoginResult> {
  const user = await input.store.findUserByEmail(input.email);
  if (!user) return { ok: false, code: "invalid_credentials" };

  const ok = await verifyPassword(input.password, user.passwordHash);
  if (!ok) return { ok: false, code: "invalid_credentials" };

  const token = createSessionToken();
  await input.store.createSession({
    token,
    userId: user.id,
    expiresAt: new Date(Date.now() + SESSION_TTL_MS),
  });

  return { ok: true, token };
}


