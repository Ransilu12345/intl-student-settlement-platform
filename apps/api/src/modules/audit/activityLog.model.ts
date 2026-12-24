import { Schema, model, type InferSchemaType, type Types } from 'mongoose';
import { ROLES } from '@settlement/shared';

/** Append-only accountability log for administrative and moderation actions (SRS ADMIN-05, SEC-07). */
const activityLogSchema = new Schema(
  {
    actorId: { type: Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    actorName: { type: String, default: null },
    actorRole: { type: String, enum: ROLES, default: null },
    action: { type: String, required: true, maxlength: 80, index: true },
    targetType: { type: String, maxlength: 50 },
    targetId: { type: String, maxlength: 50 },
    summary: { type: String, required: true, maxlength: 300 },
    metadata: { type: Schema.Types.Mixed, default: undefined },
    ip: { type: String, maxlength: 64 },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
activityLogSchema.index({ createdAt: -1 });

export type ActivityLogDoc = InferSchemaType<typeof activityLogSchema> & { _id: Types.ObjectId };
export const ActivityLog = model('ActivityLog', activityLogSchema);
