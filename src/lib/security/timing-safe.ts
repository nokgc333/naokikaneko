import { timingSafeEqual } from "node:crypto";

/**
 * Compares two strings in a time that does not reveal where they differ. The shorter one is padded
 * because timingSafeEqual needs equal lengths, so the lengths are compared separately.
 */
export function safeEqual(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  const size = Math.max(a.length, b.length);
  const paddedA = Buffer.alloc(size);
  const paddedB = Buffer.alloc(size);
  a.copy(paddedA);
  b.copy(paddedB);
  const sameBytes = timingSafeEqual(paddedA, paddedB);
  return sameBytes && a.length === b.length;
}
