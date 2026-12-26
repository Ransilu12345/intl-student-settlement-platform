import type { ErrorRequestHandler, RequestHandler } from 'express';
import mongoose from 'mongoose';
import { AppError } from '../lib/errors.js';
import { logger } from '../config/logger.js';

export const notFoundHandler: RequestHandler = (req, res) => {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.path} not found`,
      requestId: req.id,
    },
  });
};

/**
 * Central error handler. Internal details (stack traces, driver messages) are logged but never
 * returned to the client.
 */
export const errorHandler: ErrorRequestHandler = (err: unknown, req, res, _next) => {
  const requestId =
    typeof req.id === 'string' || typeof req.id === 'number' ? String(req.id) : undefined;

  if (err instanceof AppError) {
    if (err.status >= 500 && err.status !== 503) logger.error({ err, requestId }, err.message);
    res.status(err.status).json({
      error: { code: err.code, message: err.message, details: err.details, requestId },
    });
    return;
  }

  // Malformed JSON body or payload too large from express.json()
  if (typeof err === 'object' && err !== null && 'type' in err) {
    const type = (err as { type?: string }).type;
    if (type === 'entity.parse.failed') {
      res
        .status(400)
        .json({ error: { code: 'BAD_JSON', message: 'Malformed JSON body', requestId } });
      return;
    }
    if (type === 'entity.too.large') {
      res.status(413).json({
        error: { code: 'PAYLOAD_TOO_LARGE', message: 'Request body is too large', requestId },
      });
      return;
    }
  }

  if (err instanceof mongoose.Error.CastError) {
    res
      .status(400)
      .json({ error: { code: 'BAD_REQUEST', message: 'Invalid identifier', requestId } });
    return;
  }

  if (typeof err === 'object' && err !== null && (err as { code?: number }).code === 11000) {
    res.status(409).json({
      error: {
        code: 'CONFLICT',
        message: 'A record with these details already exists',
        requestId,
      },
    });
    return;
  }

  logger.error({ err, requestId }, 'Unhandled error');
  res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred. Please try again.',
      requestId,
    },
  });
};
