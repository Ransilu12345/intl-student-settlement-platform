import type { Request } from 'express';
import { ActivityLog } from './activityLog.model.js';
import { logger } from '../../config/logger.js';

export interface ActivityInput {
  action: string;
  summary: string;
  targetType?: string;
  targetId?: string;
  metadata?: Record<string, unknown>;
}

/**
 * Records an accountability event. Failures are logged and swallowed so that auditing can never
 * break the primary workflow; the structured application log remains as a secondary trail.
 */
export async function recordActivity(req: Request | null, input: ActivityInput): Promise<void> {
  const auth = req?.auth;
  try {
    await ActivityLog.create({
      actorId: auth?.userId ?? null,
      actorName: auth?.name ?? null,
      actorRole: auth?.role ?? null,
      ip: req?.ip,
      ...input,
    });
  } catch (err) {
    logger.error({ err, action: input.action }, 'Failed to record activity log');
  }
}
