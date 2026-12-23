/**
 * Environment configuration, validated at start-up (SRS MAINT-02, CI-03).
 * The process refuses to start with an invalid or insecure configuration.
 */
import { z } from 'zod';
import { DEFAULT_BRAND } from '@settlement/shared';

const bool = (fallback: boolean) => z.stringbool().default(fallback);
const csv = z
  .string()
  .default('')
  .transform((v) =>
    v
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  );

const INSECURE_SECRETS = ['change-me', 'changeme', 'secret', 'development-secret'];

const schema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    /** Product name used in emails and the AI assistant (keep in sync with VITE_APP_NAME). */
    APP_NAME: z.string().trim().min(1).default(DEFAULT_BRAND.name),
    /** Public URL of the web client — used for links in emails. */
    APP_URL: z.url().default('http://localhost:5173'),
    LOG_LEVEL: z
      .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])
      .default('info'),

    MONGODB_URI: z.string().min(1).default('mongodb://localhost:27017/settlement_platform'),

    CORS_ORIGINS: csv,
    /** Number of reverse-proxy hops to trust for client IPs (Caddy = 1). */
    TRUST_PROXY: z.coerce.number().int().min(0).max(5).default(0),

    JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET must be at least 32 characters'),
    JWT_ACCESS_TTL_SECONDS: z.coerce.number().int().min(60).max(3600).default(900),
    JWT_ISSUER: z.string().default('settlement-platform-api'),
    JWT_AUDIENCE: z.string().default('settlement-platform-web'),
    REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().min(1).max(60).default(7),
    COOKIE_SECURE: z.stringbool().optional(),
    BCRYPT_ROUNDS: z.coerce.number().int().min(10).max(15).default(12),
    LOGIN_MAX_ATTEMPTS: z.coerce.number().int().min(3).max(20).default(5),
    LOGIN_LOCK_MINUTES: z.coerce.number().int().min(1).max(1440).default(15),

    SMTP_HOST: z.string().optional(),
    SMTP_PORT: z.coerce.number().int().default(587),
    SMTP_SECURE: bool(false),
    SMTP_USER: z.string().optional(),
    SMTP_PASS: z.string().optional(),
    /** Defaults to "<APP_NAME>" <no-reply@example.com>; required in production when SMTP is configured. */
    EMAIL_FROM: z.string().optional(),

    SCHEDULER_ENABLED: bool(true),
    REMINDER_CRON: z.string().default('0 8 * * *'),
    REMINDER_TIMEZONE: z.string().default('Asia/Colombo'),
    REMINDER_DAYS_AHEAD: z.coerce.number().int().min(1).max(30).default(3),

    AI_ENABLED: bool(false),
    LLM_PROVIDER: z.enum(['openai', 'anthropic', 'google']).default('openai'),
    LLM_MODEL: z.string().optional(),
    LLM_TEMPERATURE: z.coerce.number().min(0).max(1).default(0.2),
    LLM_TIMEOUT_MS: z.coerce.number().int().min(1000).max(120_000).default(30_000),
    EMBEDDING_PROVIDER: z.enum(['openai', 'google']).default('openai'),
    EMBEDDING_MODEL: z.string().optional(),
    EMBEDDING_DIMENSIONS: z.coerce.number().int().min(64).max(4096).default(1536),
    OPENAI_API_KEY: z.string().optional(),
    ANTHROPIC_API_KEY: z.string().optional(),
    GOOGLE_API_KEY: z.string().optional(),
    VECTOR_INDEX_NAME: z.string().default('knowledge_vector_index'),
    RAG_TOP_K: z.coerce.number().int().min(1).max(20).default(5),
    RAG_MIN_SCORE: z.coerce.number().min(0).max(1).default(0.55),
    AI_CONVERSATION_RETENTION_DAYS: z.coerce.number().int().min(1).max(3650).default(90),
    AI_REQUESTS_PER_MINUTE: z.coerce.number().int().min(1).max(120).default(10),

    BOOTSTRAP_ADMIN_EMAIL: z.email().optional(),
    BOOTSTRAP_ADMIN_PASSWORD: z.string().optional(),
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV === 'production') {
      if (INSECURE_SECRETS.some((s) => env.JWT_ACCESS_SECRET.toLowerCase().includes(s))) {
        ctx.addIssue({
          code: 'custom',
          path: ['JWT_ACCESS_SECRET'],
          message: 'JWT_ACCESS_SECRET looks like a placeholder; generate a random secret',
        });
      }
      if (env.CORS_ORIGINS.length === 0) {
        ctx.addIssue({ code: 'custom', path: ['CORS_ORIGINS'], message: 'Required in production' });
      }
    }
    if (env.NODE_ENV === 'production' && env.SMTP_HOST && !env.EMAIL_FROM) {
      ctx.addIssue({
        code: 'custom',
        path: ['EMAIL_FROM'],
        message: 'Required in production when SMTP_HOST is set',
      });
    }
    if (env.AI_ENABLED) {
      if (!env.LLM_MODEL) {
        ctx.addIssue({
          code: 'custom',
          path: ['LLM_MODEL'],
          message: 'Required when AI_ENABLED=true',
        });
      }
      if (!env.EMBEDDING_MODEL) {
        ctx.addIssue({
          code: 'custom',
          path: ['EMBEDDING_MODEL'],
          message: 'Required when AI_ENABLED=true',
        });
      }
      const keyFor = {
        openai: 'OPENAI_API_KEY',
        anthropic: 'ANTHROPIC_API_KEY',
        google: 'GOOGLE_API_KEY',
      } as const;
      for (const provider of new Set([env.LLM_PROVIDER, env.EMBEDDING_PROVIDER])) {
        const key = keyFor[provider];
        if (!env[key]) {
          ctx.addIssue({
            code: 'custom',
            path: [key],
            message: `Required for provider "${provider}"`,
          });
        }
      }
    }
    if (env.BOOTSTRAP_ADMIN_EMAIL && (env.BOOTSTRAP_ADMIN_PASSWORD?.length ?? 0) < 12) {
      ctx.addIssue({
        code: 'custom',
        path: ['BOOTSTRAP_ADMIN_PASSWORD'],
        message: 'Must be at least 12 characters when BOOTSTRAP_ADMIN_EMAIL is set',
      });
    }
  });

export type Env = Omit<z.infer<typeof schema>, 'EMAIL_FROM'> & {
  EMAIL_FROM: string;
  isProduction: boolean;
  isTest: boolean;
  cookieSecure: boolean;
};

function load(): Env {
  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `  - ${i.path.join('.')}: ${i.message}`)
      .join('\n');
    // Logger is not available yet (it depends on env), so write directly to stderr.
    console.error(`Invalid environment configuration:\n${issues}`);
    throw new Error('Invalid environment configuration');
  }
  const env = parsed.data;
  const isProduction = env.NODE_ENV === 'production';
  return {
    ...env,
    EMAIL_FROM: env.EMAIL_FROM ?? `"${env.APP_NAME.replace(/"/g, '')}" <no-reply@example.com>`,
    isProduction,
    isTest: env.NODE_ENV === 'test',
    cookieSecure: env.COOKIE_SECURE ?? isProduction,
  };
}

export const env: Env = load();
