import jwt from 'jsonwebtoken';
import type { Role } from '@settlement/shared';
import { env } from '../config/env.js';

export interface AccessTokenClaims {
  sub: string;
  role: Role;
  /** Token version — incremented to revoke all outstanding access tokens for a user. */
  tv: number;
}

/** Signs a short-lived access token (SRS AUTH-03, SEC-03). */
export function signAccessToken(claims: AccessTokenClaims): string {
  return jwt.sign({ role: claims.role, tv: claims.tv }, env.JWT_ACCESS_SECRET, {
    algorithm: 'HS256',
    subject: claims.sub,
    issuer: env.JWT_ISSUER,
    audience: env.JWT_AUDIENCE,
    expiresIn: env.JWT_ACCESS_TTL_SECONDS,
  });
}

export function verifyAccessToken(token: string): AccessTokenClaims & { iat: number } {
  const payload = jwt.verify(token, env.JWT_ACCESS_SECRET, {
    algorithms: ['HS256'],
    issuer: env.JWT_ISSUER,
    audience: env.JWT_AUDIENCE,
  });
  if (typeof payload === 'string' || !payload.sub || typeof payload.role !== 'string') {
    throw new Error('Malformed token payload');
  }
  return {
    sub: payload.sub,
    role: payload.role as Role,
    tv: typeof payload.tv === 'number' ? payload.tv : 0,
    iat: payload.iat ?? 0,
  };
}
