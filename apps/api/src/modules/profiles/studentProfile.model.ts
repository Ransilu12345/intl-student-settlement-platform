import { Schema, model, type InferSchemaType, type Types } from 'mongoose';
import {
  ACCOMMODATION_STATUSES,
  ARRIVAL_STAGES,
  SETTLEMENT_NEEDS,
  SRI_LANKA_DISTRICTS,
  STUDY_LEVELS,
} from '@settlement/shared';

/**
 * Non-sensitive attributes needed for personalisation (SRS PROF-02, PROF-03).
 * Deliberately excludes passport numbers, visa numbers, health or financial data.
 */
const studentProfileSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    institutionId: { type: Schema.Types.ObjectId, ref: 'Institution', default: null, index: true },
    institutionOther: { type: String, maxlength: 150 },
    programme: { type: String, maxlength: 150 },
    studyLevel: { type: String, enum: STUDY_LEVELS },
    nationality: { type: String, maxlength: 80 },
    currentLocation: { type: String, enum: SRI_LANKA_DISTRICTS },
    currentCountry: { type: String, maxlength: 80 },
    arrivalStage: { type: String, enum: ARRIVAL_STAGES, required: true },
    arrivalDate: { type: Date, default: null },
    accommodationStatus: { type: String, enum: ACCOMMODATION_STATUSES, required: true },
    settlementNeeds: [{ type: String, enum: SETTLEMENT_NEEDS }],
    savedServiceIds: [{ type: Schema.Types.ObjectId, ref: 'Service' }],
  },
  { timestamps: true },
);

export type StudentProfileDoc = InferSchemaType<typeof studentProfileSchema> & {
  _id: Types.ObjectId;
};
export const StudentProfile = model('StudentProfile', studentProfileSchema);
