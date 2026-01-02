import crypto from "node:crypto";

import type { UserId } from "./types";

export function createUserId(): UserId {
  return crypto.randomUUID() as UserId;
}


