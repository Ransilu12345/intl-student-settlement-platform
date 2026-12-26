import { type Types } from 'mongoose';
import {
  NOTIFICATION_TYPE_GROUP,
  type NotificationDTO,
  type NotificationType,
  type Role,
} from '@settlement/shared';
import { Notification, type NotificationDoc } from './notification.model.js';
import { User } from '../users/user.model.js';
import { sendMail } from '../../lib/mailer.js';
import { env } from '../../config/env.js';
import { logger } from '../../config/logger.js';

/** Notification types that are also delivered by email when the user has opted in. */
const EMAIL_TYPES = new Set<NotificationType>([
  'task_due_soon',
  'task_overdue',
  'service_approved',
  'service_rejected',
  'support_response',
  'support_updated',
  'account_update',
]);

export interface NotifyInput {
  userId: string | Types.ObjectId;
  type: NotificationType;
  title: string;
  body: string;
  link?: string;
  dedupeKey?: string;
}

export function toNotificationDTO(n: NotificationDoc): NotificationDTO {
  return {
    id: String(n._id),
    type: n.type,
    title: n.title,
    body: n.body,
    link: n.link ?? null,
    readAt: n.readAt?.toISOString() ?? null,
    createdAt: (n as unknown as { createdAt: Date }).createdAt.toISOString(),
  };
}

/**
 * Creates an in-app notification (SRS NOT-01) and, for selected types, an email (NOT-02).
 * Duplicate `dedupeKey`s are ignored so scheduled reminders are idempotent.
 * Never throws: notifications are a side effect and must not break the triggering workflow.
 */
export async function notify(input: NotifyInput): Promise<void> {
  try {
    const doc = await Notification.create({
      userId: input.userId,
      type: input.type,
      group: NOTIFICATION_TYPE_GROUP[input.type],
      title: input.title,
      body: input.body,
      link: input.link ?? null,
      dedupeKey: input.dedupeKey,
    });

    if (!EMAIL_TYPES.has(input.type)) return;
    const user = await User.findById(input.userId)
      .select('email name status emailNotifications')
      .lean();
    if (!user || user.status !== 'active' || !user.emailNotifications) return;

    const sent = await sendMail({
      to: user.email,
      subject: `${input.title} — ${env.APP_NAME}`,
      paragraphs: [`Hi ${user.name},`, input.body],
      action: input.link
        ? { label: `Open ${env.APP_NAME}`, url: new URL(input.link, env.APP_URL).toString() }
        : undefined,
    });
    if (sent) await Notification.updateOne({ _id: doc._id }, { $set: { emailedAt: new Date() } });
  } catch (err) {
    if ((err as { code?: number }).code === 11000) return; // duplicate reminder — expected
    logger.error({ err, type: input.type }, 'Failed to create notification');
  }
}

export async function notifyUsersWithRole(
  roles: Role[],
  input: Omit<NotifyInput, 'userId'>,
  filter: Record<string, unknown> = {},
): Promise<void> {
  const users = await User.find({ role: { $in: roles }, status: 'active', ...filter })
    .select('_id')
    .lean();
  await Promise.all(users.map((u) => notify({ ...input, userId: u._id })));
}
