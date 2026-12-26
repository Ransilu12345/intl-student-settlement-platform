import type { RequestHandler, Request } from 'express';
import {
  roleHasPermission,
  ROLE_PERMISSIONS,
  type Permission,
  type Role,
} from '@settlement/shared';
import { verifyAccessToken } from '../lib/jwt.js';
import { forbidden, unauthorized } from '../lib/errors.js';
import { User } from '../modules/users/user.model.js';

export interface AuthContext {
  userId: string;
  role: Role;
  name: string;
  email: string;
  permissions: readonly Permission[];
  institutionId: string | null;
}

declare module 'express-serve-static-core' {
  interface Request {
    auth?: AuthContext;
  }
}

/**
 * Verifies the bearer access token and re-checks the account on every request so that
 * suspension, role changes and logout-everywhere take effect immediately (SRS SEC-01).
 */
export const authenticate: RequestHandler = async (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) throw unauthorized();

  let claims: ReturnType<typeof verifyAccessToken>;
  try {
    claims = verifyAccessToken(header.slice('Bearer '.length));
  } catch {
    throw unauthorized('Your session has expired. Please sign in again.');
  }

  const user = await User.findById(claims.sub)
    .select('name email role status tokenVersion institutionId')
    .lean();
  if (
    !user ||
    user.status !== 'active' ||
    user.tokenVersion !== claims.tv ||
    user.role !== claims.role
  ) {
    throw unauthorized('Your session is no longer valid. Please sign in again.');
  }

  const role = user.role;
  req.auth = {
    userId: String(user._id),
    role,
    name: user.name,
    email: user.email,
    permissions: ROLE_PERMISSIONS[role],
    institutionId: user.institutionId ? String(user.institutionId) : null,
  };
  next();
};

/** Requires every listed permission (backend RBAC is authoritative — SRS AUTH-05, UI-02). */
export function requirePermission(...permissions: Permission[]): RequestHandler {
  return (req, _res, next) => {
    const auth = req.auth;
    if (!auth) throw unauthorized();
    if (!permissions.every((p) => roleHasPermission(auth.role, p))) throw forbidden();
    next();
  };
}

/** Requires at least one of the listed permissions. */
export function requireAnyPermission(...permissions: Permission[]): RequestHandler {
  return (req, _res, next) => {
    const auth = req.auth;
    if (!auth) throw unauthorized();
    if (!permissions.some((p) => roleHasPermission(auth.role, p))) throw forbidden();
    next();
  };
}

export function requireRole(...roles: Role[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.auth) throw unauthorized();
    if (!roles.includes(req.auth.role)) throw forbidden();
    next();
  };
}

/** Typed accessor for handlers mounted behind `authenticate`. */
export function authOf(req: Request): AuthContext {
  if (!req.auth) throw unauthorized();
  return req.auth;
}
