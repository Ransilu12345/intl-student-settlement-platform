import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';

/** bcrypt hashing (SRS AUTH-04, SEC-02). Plaintext passwords are never stored or logged. */
export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, env.BCRYPT_ROUNDS);
}

export function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

/** Pre-computed hash used to keep login timing constant when the email does not exist. */
let dummyHash: string | undefined;
export async function burnPasswordCheck(plain: string): Promise<void> {
  dummyHash ??= await bcrypt.hash('timing-equaliser-not-a-real-password', env.BCRYPT_ROUNDS);
  await bcrypt.compare(plain, dummyHash);
}
