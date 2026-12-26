import type { RequestHandler } from 'express';
import { env } from '../config/env.js';
import { forbidden } from '../lib/errors.js';

/**
 * CSRF defence-in-depth for cookie-authenticated endpoints (refresh/logout). The refresh cookie
 * is already SameSite=Strict; this additionally rejects cross-origin browser requests.
 */
export const originCheck: RequestHandler = (req, _res, next) => {
  const origin = req.get('origin');
  if (!origin) return next(); // non-browser clients and same-origin GETs omit Origin
  const allowed = new Set(env.CORS_ORIGINS);
  if (allowed.size === 0 && !env.isProduction) return next();
  if (!allowed.has(origin)) throw forbidden('Cross-origin request rejected');
  next();
};
