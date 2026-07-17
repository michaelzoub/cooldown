import "server-only";

import { timingSafeEqual } from "node:crypto";

export function verifyBearer(authorization: string | null, expectedSecret: string) {
  if (!authorization?.startsWith("Bearer ")) return false;
  const supplied = Buffer.from(authorization.slice(7));
  const expected = Buffer.from(expectedSecret);
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}
