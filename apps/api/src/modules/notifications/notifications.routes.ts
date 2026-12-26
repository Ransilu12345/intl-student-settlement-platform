import { Router } from 'express';
import { z } from 'zod';
import { NOTIFICATION_GROUPS, paginationQuerySchema } from '@settlement/shared';
import { handler, idParams } from '../../lib/handler.js';
import { notFound } from '../../lib/errors.js';
import { paginated, skipFor } from '../../lib/pagination.js';
import { authOf, requirePermission } from '../../middleware/auth.js';
import { Notification } from './notification.model.js';
import { toNotificationDTO } from './notification.service.js';

const listQuery = paginationQuerySchema.extend({
  group: z.enum(NOTIFICATION_GROUPS).optional(),
  unread: z.enum(['true', 'false']).optional(),
});

/** In-app notification centre (SRS NOT-01, NOT-03). */
export const notificationsRouter = Router();
notificationsRouter.use(requirePermission('notifications:own'));

notificationsRouter.get(
  '/',
  handler({ query: listQuery }, async ({ query }, req) => {
    const filter: Record<string, unknown> = { userId: authOf(req).userId };
    if (query.group) filter.group = query.group;
    if (query.unread === 'true') filter.readAt = null;
    const [items, total] = await Promise.all([
      Notification.find(filter)
        .sort({ createdAt: -1 })
        .skip(skipFor(query))
        .limit(query.pageSize)
        .lean(),
      Notification.countDocuments(filter),
    ]);
    return paginated(items.map(toNotificationDTO), total, query);
  }),
);

notificationsRouter.get(
  '/unread-count',
  handler({}, async (_i, req) => ({
    count: await Notification.countDocuments({ userId: authOf(req).userId, readAt: null }),
  })),
);

notificationsRouter.patch(
  '/:id/read',
  handler({ params: idParams }, async ({ params }, req) => {
    const n = await Notification.findOneAndUpdate(
      { _id: params.id, userId: authOf(req).userId },
      { $set: { readAt: new Date() } },
      { returnDocument: 'after' },
    ).lean();
    if (!n) throw notFound('Notification');
    return { notification: toNotificationDTO(n) };
  }),
);

notificationsRouter.post(
  '/read-all',
  handler({}, async (_i, req) => {
    const result = await Notification.updateMany(
      { userId: authOf(req).userId, readAt: null },
      { $set: { readAt: new Date() } },
    );
    return { updated: result.modifiedCount };
  }),
);
