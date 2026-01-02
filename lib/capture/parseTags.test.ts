import { describe, expect, it } from "vitest";

import { parseTags } from "./parseTags";

describe("parseTags", () => {
  it("splitta per virgola, trimma e rimuove vuoti", () => {
    expect(parseTags("  a, b , , c  ")).toEqual(["a", "b", "c"]);
  });

  it("deduplica mantenendo l'ordine", () => {
    expect(parseTags("a,b,a")).toEqual(["a", "b"]);
  });
});


