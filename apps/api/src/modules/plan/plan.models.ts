import { Schema, model, type InferSchemaType, type Types } from 'mongoose';
import {
  ACCOMMODATION_STATUSES,
  ARRIVAL_STAGES,
  SETTLEMENT_NEEDS,
  TASK_STAGES,
  TASK_STATUSES,
  type TaskStage,
  type TaskStatus,
} from '@settlement/shared';

export interface TaskSnapshot {
  title: string;
  summary: string;
  whyImportant?: string | null;
  guidance?: string | null;
  requiredItems: string[];
  stage: TaskStage;
  category: string;
  order: number;
  resourceLinks: { label: string; url: string }[];
  relatedServiceCategory?: string | null;
  dueOffsetDays?: number | null;
}

export interface IStudentTask {
  _id: Types.ObjectId;
  studentId: Types.ObjectId;
  templateId: Types.ObjectId;
  templateVersion: number;
  snapshot: TaskSnapshot;
  status: TaskStatus;
  dueDate: Date | null;
  completedAt: Date | null;
  history: { status: TaskStatus; at: Date }[];
  createdAt: Date;
  updatedAt: Date;
}

const linkSchema = new Schema(
  {
    label: { type: String, required: true, maxlength: 120 },
    url: { type: String, required: true, maxlength: 500 },
  },
  { _id: false },
);

/** Reusable settlement task definition (SRS PLAN-03, PLAN-04). */
const taskTemplateSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    summary: { type: String, required: true, maxlength: 500 },
    whyImportant: { type: String, maxlength: 1000 },
    guidance: { type: String, maxlength: 5000 },
    requiredItems: [{ type: String, maxlength: 200 }],
    stage: { type: String, enum: TASK_STAGES, required: true, index: true },
    category: { type: String, required: true, maxlength: 60, index: true },
    order: { type: Number, default: 0 },
    /** Due date relative to the student's arrival date (negative = before arrival). */
    dueOffsetDays: { type: Number, default: null },
    resourceLinks: [linkSchema],
    relatedServiceCategory: { type: String, maxlength: 60 },
    /** Empty arrays mean "applies to everyone". */
    applicability: {
      needs: [{ type: String, enum: SETTLEMENT_NEEDS }],
      arrivalStages: [{ type: String, enum: ARRIVAL_STAGES }],
      accommodationStatuses: [{ type: String, enum: ACCOMMODATION_STATUSES }],
      institutionIds: [{ type: Schema.Types.ObjectId, ref: 'Institution' }],
    },
    isActive: { type: Boolean, default: true, index: true },
    version: { type: Number, default: 1 },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);

export type TaskTemplateDoc = InferSchemaType<typeof taskTemplateSchema> & { _id: Types.ObjectId };
export const TaskTemplate = model('TaskTemplate', taskTemplateSchema);

/**
 * A task in one student's plan. A snapshot of the template is stored so that later template
 * edits never silently change a student's history (SRS PLAN-05, DATA-02).
 */
const studentTaskSchema = new Schema<IStudentTask>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    templateId: { type: Schema.Types.ObjectId, ref: 'TaskTemplate', required: true },
    templateVersion: { type: Number, required: true },
    snapshot: {
      title: { type: String, required: true },
      summary: { type: String, required: true },
      whyImportant: String,
      guidance: String,
      requiredItems: [String],
      stage: { type: String, enum: TASK_STAGES, required: true },
      category: { type: String, required: true },
      order: { type: Number, default: 0 },
      resourceLinks: [linkSchema],
      relatedServiceCategory: String,
      dueOffsetDays: { type: Number, default: null },
    },
    status: { type: String, enum: TASK_STATUSES, default: 'pending', index: true },
    dueDate: { type: Date, default: null, index: true },
    completedAt: { type: Date, default: null },
    history: [
      {
        _id: false,
        status: { type: String, enum: TASK_STATUSES, required: true },
        at: { type: Date, required: true },
      },
    ],
  },
  { timestamps: true },
);
studentTaskSchema.index({ studentId: 1, templateId: 1 }, { unique: true });

export type StudentTaskDoc = IStudentTask;
export const StudentTask = model<IStudentTask>('StudentTask', studentTaskSchema);
