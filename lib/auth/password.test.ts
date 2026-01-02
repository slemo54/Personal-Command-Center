import { describe, expect, it } from "vitest";

import { hashPassword, verifyPassword } from "./password";

describe("hashPassword / verifyPassword", () => {
  it("verifica una password valida", async () => {
    const hash = await hashPassword("super-segreta");
    expect(await verifyPassword("super-segreta", hash)).toBe(true);
  });

  it("rifiuta una password sbagliata", async () => {
    const hash = await hashPassword("super-segreta");
    expect(await verifyPassword("nope", hash)).toBe(false);
  });
});


