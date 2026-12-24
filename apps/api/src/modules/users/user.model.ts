import { Schema, model, type InferSchemaType, type Types } from 'mongoose';
import { ACCOUNT_STATUSES, ROLES } from '@settlement/shared';

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    /** Unique login identifier (SRS DATA-01). */
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
      unique: true,
    },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, required: true, default: 'student', index: true },
    status: {
      type: String,
      enum: ACCOUNT_STATUSES,
      required: true,
      default: 'active',
      index: true,
    },
    /** Officers are scoped to an institution (least privilege, SRS SEC-05/BR-04). */
    institutionId: { type: Schema.Types.ObjectId, ref: 'Institution', default: null, index: true },
    emailNotifications: { type: Boolean, default: true },
    onboardingCompleted: { type: Boolean, default: false },
    /** Incremented to invalidate every outstanding access token for this user. */
    tokenVersion: { type: Number, default: 0 },
    failedLoginAttempts: { type: Number, default: 0, select: false },
    lockUntil: { type: Date, default: null, select: false },
    lastLoginAt: { type: Date, default: null },
    passwordChangedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

userSchema.index({ name: 'text', email: 'text' });

export type UserDoc = InferSchemaType<typeof userSchema> & { _id: Types.ObjectId };
export const User = model('User', userSchema);
