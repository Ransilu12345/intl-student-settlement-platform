import { Schema, model, type InferSchemaType, type Types } from 'mongoose';
import { ROLES, SUPPORT_CATEGORIES, SUPPORT_STATUSES } from '@settlement/shared';

const responseSchema = new Schema(
  {
    authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    authorName: { type: String, required: true },
    authorRole: { type: String, enum: ROLES, required: true },
    message: { type: String, required: true, maxlength: 4000 },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

const supportRequestSchema = new Schema(
  {
    requesterId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    /** Copied from the student's profile so officers can be scoped to their institution. */
    institutionId: { type: Schema.Types.ObjectId, ref: 'Institution', default: null, index: true },
    category: { type: String, enum: SUPPORT_CATEGORIES, required: true },
    subject: { type: String, required: true, maxlength: 150 },
    description: { type: String, required: true, maxlength: 4000 },
    status: { type: String, enum: SUPPORT_STATUSES, default: 'open', index: true },
    assigneeId: { type: Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    relatedTaskId: { type: Schema.Types.ObjectId, ref: 'StudentTask', default: null },
    responses: [responseSchema],
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export type SupportRequestDoc = InferSchemaType<typeof supportRequestSchema> & {
  _id: Types.ObjectId;
};
export const SupportRequest = model('SupportRequest', supportRequestSchema);
