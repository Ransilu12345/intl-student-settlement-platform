import { Schema, model } from 'mongoose';
import { SRI_LANKA_DISTRICTS } from '@settlement/shared';

const institutionSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 150, unique: true },
    shortName: { type: String, trim: true, maxlength: 20 },
    district: { type: String, enum: SRI_LANKA_DISTRICTS },
    website: { type: String, maxlength: 500 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

export const Institution = model('Institution', institutionSchema);
