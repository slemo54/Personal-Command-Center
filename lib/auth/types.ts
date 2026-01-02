export type UserId = string & { readonly __brand: "UserId" };
export type SessionToken = string & { readonly __brand: "SessionToken" };

export type User = {
  id: UserId;
  email: string;
  passwordHash: string;
  createdAt: Date;
};

export type Session = {
  token: SessionToken;
  userId: UserId;
  createdAt: Date;
  expiresAt: Date;
};

export type AuthStore = {
  getUserCount: () => Promise<number>;
  createUser: (input: { email: string; passwordHash: string }) => Promise<User>;
  findUserByEmail: (email: string) => Promise<User | null>;
  createSession: (input: {
    token: SessionToken;
    userId: UserId;
    expiresAt: Date;
  }) => Promise<Session>;
  findSessionByToken: (token: SessionToken) => Promise<Session | null>;
  deleteSessionByToken: (token: SessionToken) => Promise<void>;
};


