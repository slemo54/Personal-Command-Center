import type { AuthStore, Session, SessionToken, User } from "./types";
import { createUserId } from "./ids";

export type MemoryAuthState = {
  users: User[];
  sessions: Session[];
};

const globalForAuth = globalThis as unknown as {
  __pccAuthState?: MemoryAuthState;
};

function getState(): MemoryAuthState {
  if (!globalForAuth.__pccAuthState) {
    globalForAuth.__pccAuthState = { users: [], sessions: [] };
  }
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
      const target = email.toLowerCase();
      return state.users.find((u) => u.email === target) ?? null;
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


