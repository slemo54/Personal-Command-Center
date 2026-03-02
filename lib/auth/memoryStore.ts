import type { AuthStore, Session, SessionToken, User } from "./types";
import { createUserId } from "./ids";
import { hashPasswordSync, verifyPassword } from "./password";

export type MemoryAuthState = {
  users: User[];
  sessions: Session[];
};

const globalForAuth = globalThis as unknown as {
  __pccAuthState?: MemoryAuthState;
};

// Hardcoded admin for demo
const ADMIN_EMAIL = "admin@mjs.local";
const ADMIN_PASSWORD = "admin123456";

function getState(): MemoryAuthState {
  // Always recreate to ensure clean state
  const defaultUser = {
    id: createUserId(),
    email: ADMIN_EMAIL,
    passwordHash: hashPasswordSync(ADMIN_PASSWORD),
    createdAt: new Date(),
  };
  globalForAuth.__pccAuthState = { users: [defaultUser], sessions: [] };
  console.log("[Auth] Created default user:", ADMIN_EMAIL);
  return globalForAuth.__pccAuthState;
}

function asSessionToken(value: string): SessionToken {
  return value as SessionToken;
}

export function createMemoryAuthStore(
  initialState: MemoryAuthState = getState(),
): AuthStore {
  const state = initialState;

  return {
    async getUserCount() {
      return state.users.length;
    },

    async createUser(input) {
      const user: User = {
        id: createUserId(),
        email: input.email.toLowerCase(),
        passwordHash: input.passwordHash,
        createdAt: new Date(),
      };

      state.users.push(user);
      return user;
    },

    async findUserByEmail(email) {
      const target = email.toLowerCase().trim();
      console.log("[Auth] Looking for user:", target);
      console.log("[Auth] Available users:", state.users.map(u => u.email));
      const user = state.users.find((u) => u.email === target) ?? null;
      console.log("[Auth] Found user:", user ? "yes" : "no");
      return user;
    },

    async createSession(input) {
      const session: Session = {
        token: input.token,
        userId: input.userId,
        createdAt: new Date(),
        expiresAt: input.expiresAt,
      };

      state.sessions.push(session);
      return session;
    },

    async findSessionByToken(token) {
      const now = Date.now();
      const s =
        state.sessions.find((x) => x.token === asSessionToken(token)) ?? null;
      if (!s) return null;
      if (s.expiresAt.getTime() <= now) return null;
      return s;
    },

    async deleteSessionByToken(token) {
      state.sessions.splice(
        0,
        state.sessions.length,
        ...state.sessions.filter((s) => s.token !== token),
      );
    },
  };
}
