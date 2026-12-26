import { rateLimit, ipKeyGenerator, type Options } from 'express-rate-limit';
import type { Request, Response } from 'express';
import { env } from '../config/env.js';

/**
 * Rate limits are sized for campus networks where many students share one public IP (NAT):
 * credential limits are keyed per account+IP rather than per IP alone, while per-IP ceilings stay
 * high enough for a whole cohort registering during orientation. Account lockout (auth.service)
 * provides a second layer against password guessing.
 *
 * The default in-memory store is per instance; use a shared store (e.g. Redis) if the API is
 * scaled horizontally.
 */
const common: Partial<Options> = {
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: () => env.isTest,
  handler: (_req: Request, res: Response) => {
    res.status(429).json({
      error: { code: 'TOO_MANY_REQUESTS', message: 'Too many requests, please try again later.' },
    });
  },
};

const ip = (req: Request) => ipKeyGenerator(req.ip ?? 'unknown');
const emailOf = (req: Request) => {
  const email: unknown = (req.body as Record<string, unknown> | undefined)?.email;
  return typeof email === 'string' ? email.trim().toLowerCase().slice(0, 254) : '';
};

/** Baseline protection for the whole API (per IP). */
export const globalLimiter = rateLimit({ ...common, windowMs: 15 * 60_000, limit: 3000 });

/** Login attempts per account and IP — slows targeted guessing without blocking a shared campus IP. */
export const loginAccountLimiter = rateLimit({
  ...common,
  windowMs: 15 * 60_000,
  limit: 10,
  keyGenerator: (req) => `${ip(req)}|${emailOf(req)}`,
});

/** Login attempts per IP — stops password spraying across many accounts from one source. */
export const loginIpLimiter = rateLimit({ ...common, windowMs: 15 * 60_000, limit: 300 });

/** Session refresh happens on every page load and token expiry, so this ceiling is generous. */
export const refreshLimiter = rateLimit({ ...common, windowMs: 15 * 60_000, limit: 600 });

/** Registration per IP (orientation-day cohorts behind one NAT). */
export const registerLimiter = rateLimit({ ...common, windowMs: 60 * 60_000, limit: 100 });

/** Password-reset emails per account and IP — limits email abuse. */
export const passwordResetLimiter = rateLimit({
  ...common,
  windowMs: 60 * 60_000,
  limit: 5,
  keyGenerator: (req) => `${ip(req)}|${emailOf(req)}`,
});

/** Authenticated credential operations (password change) per user. */
export const credentialChangeLimiter = rateLimit({
  ...common,
  windowMs: 15 * 60_000,
  limit: 10,
  keyGenerator: (req) => req.auth?.userId ?? ip(req),
});

/** AI assistant — keyed per user to control LLM cost. */
export const assistantLimiter = rateLimit({
  ...common,
  windowMs: 60_000,
  limit: env.AI_REQUESTS_PER_MINUTE,
  keyGenerator: (req) => req.auth?.userId ?? ip(req),
});
