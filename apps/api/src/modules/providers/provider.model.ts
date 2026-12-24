import { Schema, model, type InferSchemaType, type Types } from 'mongoose';
import { PROVIDER_VERIFICATION_STATUSES, SRI_LANKA_DISTRICTS } from '@settlement/shared';

const providerSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    organizationName: { type: String, required: true, trim: true, maxlength: 150 },
    description: { type: String, maxlength: 2000 },
    contactEmail: { type: String, required: true, lowercase: true, maxlength: 254 },
    phone: { type: String, maxlength: 20 },
    website: { type: String, maxlength: 500 },
    address: { type: String, maxlength: 300 },
    district: { type: String, enum: SRI_LANKA_DISTRICTS },
    verificationStatus: {
      type: String,
      enum: PROVIDER_VERIFICATION_STATUSES,
      default: 'unverified',
      index: true,
    },
    verifiedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    verifiedAt: { type: Date, default: null },
    verificationNote: { type: String, maxlength: 500 },
  },
  { timestamps: true },
);

export type ProviderDoc = InferSchemaType<typeof providerSchema> & { _id: Types.ObjectId };
export const Provider = model('Provider', providerSchema);
