import { Schema, model, type InferSchemaType, type Types } from 'mongoose';
import { NOTIFICATION_GROUPS, NOTIFICATION_TYPES } from '@settlement/shared';

const notificationSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: NOTIFICATION_TYPES, required: true },
    group: { type: String, enum: NOTIFICATION_GROUPS, required: true },
    title: { type: String, required: true, maxlength: 150 },
    body: { type: String, required: true, maxlength: 1000 },
    /** Relative in-app link, e.g. /plan/tasks/:id */
    link: { type: String, maxlength: 300, default: null },
    readAt: { type: Date, default: null },
    /** Prevents duplicate reminders when the scheduler runs more than once. */
    dedupeKey: { type: String, default: undefined },
    emailedAt: { type: Date, default: null },
  },
  { timestamps: true },
);
notificationSchema.index({ userId: 1, createdAt: -1 });
notificationSchema.index({ userId: 1, readAt: 1 });
notificationSchema.index(
  { userId: 1, dedupeKey: 1 },
  { unique: true, partialFilterExpression: { dedupeKey: { $type: 'string' } } },
);

export type NotificationDoc = InferSchemaType<typeof notificationSchema> & { _id: Types.ObjectId };
export const Notification = model('Notification', notificationSchema);
