import type { AuthStore } from "./types";
import { createMemoryAuthStore } from "./memoryStore";

let store: AuthStore | null = null;

export function getAuthStore(): AuthStore {
  if (!store) {
    store = createMemoryAuthStore();
  }
  return store;
}


