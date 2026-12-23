import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

/** Cryptographically random URL-safe token. */
export function randomToken(bytes = 48): string {
  return randomBytes(bytes).toString('base64url');
}

/** One-way hash for storing opaque tokens (refresh/reset) — the raw token is never persisted. */
export function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

export function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}
