import { describe, expect, it } from "vitest";

import { createMemoryAuthStore } from "./memoryStore";
import { loginWithPassword, setupFirstUser } from "./service";

describe("auth service", () => {
  it("permette setup solo se non esiste alcun utente", async () => {
    const store = createMemoryAuthStore({ users: [], sessions: [] });

    const first = await setupFirstUser({
      store,
      email: "me@example.com",
      password: "password-lunga-123",
    });
    expect(first.ok).toBe(true);

    const second = await setupFirstUser({
      store,
      email: "me2@example.com",
      password: "password-lunga-123",
    });
    expect(second).toEqual({ ok: false, code: "already_setup" });
  });

  it("login: rifiuta credenziali errate", async () => {
    const store = createMemoryAuthStore({ users: [], sessions: [] });
    await setupFirstUser({
      store,
      email: "me@example.com",
      password: "password-lunga-123",
    });

    const res = await loginWithPassword({
      store,
      email: "me@example.com",
      password: "nope",
    });

    expect(res).toEqual({ ok: false, code: "invalid_credentials" });
  });
});


