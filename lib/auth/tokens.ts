import crypto from "node:crypto";

import type { SessionToken } from "./types";

export function createSessionToken(): SessionToken {
  return crypto.randomBytes(32).toString("hex") as SessionToken;
}


