import type { Request, RequestHandler, Response } from 'express';
import { z, type ZodType } from 'zod';
import { objectIdSchema } from '@settlement/shared';
import { validationError, type ErrorDetail } from './errors.js';

type Schemas = { body?: ZodType; query?: ZodType; params?: ZodType };
type Infer<S> = S extends ZodType ? z.output<S> : undefined;

export interface HandlerInput<S extends Schemas> {
  body: Infer<S['body']>;
  query: Infer<S['query']>;
  params: Infer<S['params']>;
}

export const idParams = z.object({ id: objectIdSchema });

function toDetails(error: z.ZodError, prefix: string): ErrorDetail[] {
  return error.issues.map((issue) => ({
    path: [prefix, ...issue.path.map(String)].filter(Boolean).join('.'),
    message: issue.message,
  }));
}

function parsePart(schema: ZodType | undefined, value: unknown, part: string): unknown {
  if (!schema) return undefined;
  const result = schema.safeParse(value ?? {});
  if (!result.success) throw validationError(toDetails(result.error, part === 'body' ? '' : part));
  return result.data;
}

/**
 * Wraps a route handler with zod validation of body/query/params (SRS SEC-04, UI-04).
 * Unknown body keys are stripped by zod, which also prevents NoSQL operator injection.
 * The resolved value is sent as JSON (or 204 when undefined).
 */
export function handler<S extends Schemas>(
  schemas: S,
  fn: (input: HandlerInput<S>, req: Request, res: Response) => unknown,
  options: { status?: number } = {},
): RequestHandler {
  return async (req, res) => {
    const input = {
      body: parsePart(schemas.body, req.body, 'body'),
      query: parsePart(schemas.query, req.query, 'query'),
      params: parsePart(schemas.params, req.params, 'params'),
    } as HandlerInput<S>;
    const result = await fn(input, req, res);
    if (res.headersSent) return;
    if (result === undefined) {
      res.status(204).end();
      return;
    }
    res.status(options.status ?? res.statusCode).json(result);
  };
}
