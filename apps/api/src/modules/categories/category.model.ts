import { Schema, model } from 'mongoose';

/** Settlement categories used to classify tasks, services and knowledge (SRS ADMIN-03). */
const categorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 60,
      unique: true,
    },
    description: { type: String, maxlength: 300 },
    appliesTo: [{ type: String, enum: ['task', 'service', 'knowledge'] }],
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

export const Category = model('Category', categorySchema);
