import { Schema, model, type InferSchemaType, type Types } from 'mongoose';
import {
  SERVICE_AVAILABILITY,
  SERVICE_STATUSES,
  SERVICE_TYPES,
  SRI_LANKA_DISTRICTS,
} from '@settlement/shared';

/**
 * Service listing with an explicit moderation state (SRS DATA-03, DATA-04).
 * Only `approved` listings are ever returned to students (SRS SERV-04, BR-01).
 */
const serviceSchema = new Schema(
  {
    providerId: { type: Schema.Types.ObjectId, ref: 'Provider', default: null, index: true },
    name: { type: String, required: true, trim: true, maxlength: 150 },
    summary: { type: String, required: true, maxlength: 300 },
    description: { type: String, required: true, maxlength: 5000 },
    category: { type: String, required: true, maxlength: 60, index: true },
    serviceType: { type: String, enum: SERVICE_TYPES, required: true },
    district: { type: String, enum: SRI_LANKA_DISTRICTS, required: true, index: true },
    address: { type: String, maxlength: 300 },
    contactEmail: { type: String, maxlength: 254 },
    contactPhone: { type: String, maxlength: 20 },
    website: { type: String, maxlength: 500 },
    eligibility: { type: String, maxlength: 1000 },
    availability: { type: String, enum: SERVICE_AVAILABILITY, default: 'available' },
    priceInfo: { type: String, maxlength: 200 },
    tags: [{ type: String, maxlength: 40 }],
    status: { type: String, enum: SERVICE_STATUSES, default: 'pending', index: true },
    submittedAt: { type: Date, default: null },
    reviewReason: { type: String, maxlength: 1000, default: null },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    reviewedAt: { type: Date, default: null },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);
serviceSchema.index(
  { name: 'text', summary: 'text', description: 'text', tags: 'text' },
  { weights: { name: 10, tags: 5, summary: 3, description: 1 }, name: 'service_text' },
);

export type ServiceDoc = InferSchemaType<typeof serviceSchema> & { _id: Types.ObjectId };
export const Service = model('Service', serviceSchema);
