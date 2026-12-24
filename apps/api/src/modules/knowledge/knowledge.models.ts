import { Schema, model, type InferSchemaType, type Types } from 'mongoose';
import { INDEX_STATUSES, KNOWLEDGE_STATUSES } from '@settlement/shared';

/**
 * Curated settlement knowledge with provenance and approval state (SRS KNOW-01..04, DATA-05).
 * Only `approved` items are chunked, embedded and searchable by the assistant (BR-06).
 */
const knowledgeItemSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    content: { type: String, required: true, maxlength: 20_000 },
    category: { type: String, required: true, maxlength: 60, index: true },
    sourceName: { type: String, required: true, maxlength: 200 },
    sourceUrl: { type: String, maxlength: 500 },
    sourcePublisher: { type: String, maxlength: 200 },
    institutionId: { type: Schema.Types.ObjectId, ref: 'Institution', default: null },
    status: { type: String, enum: KNOWLEDGE_STATUSES, default: 'draft', index: true },
    approvedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    approvedAt: { type: Date, default: null },
    lastReviewedAt: { type: Date, default: null },
    reviewDueAt: { type: Date, default: null },
    contentHash: { type: String, default: null },
    indexStatus: { type: String, enum: INDEX_STATUSES, default: 'not_indexed' },
    indexedAt: { type: Date, default: null },
    indexError: { type: String, default: null, maxlength: 500 },
    chunkCount: { type: Number, default: 0 },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);
knowledgeItemSchema.index({ title: 'text', content: 'text' }, { name: 'knowledge_text' });

export type KnowledgeItemDoc = InferSchemaType<typeof knowledgeItemSchema> & {
  _id: Types.ObjectId;
};
export const KnowledgeItem = model('KnowledgeItem', knowledgeItemSchema);

/** Embedded chunks searched with MongoDB Atlas Vector Search ($vectorSearch). */
const knowledgeChunkSchema = new Schema(
  {
    knowledgeItemId: {
      type: Schema.Types.ObjectId,
      ref: 'KnowledgeItem',
      required: true,
      index: true,
    },
    chunkIndex: { type: Number, required: true },
    text: { type: String, required: true },
    embedding: { type: [Number], required: true },
    isActive: { type: Boolean, default: true },
    category: { type: String, required: true },
    title: { type: String, required: true },
    sourceName: { type: String, required: true },
    sourceUrl: { type: String },
  },
  { timestamps: true, collection: 'knowledge_chunks' },
);

export type KnowledgeChunkDoc = InferSchemaType<typeof knowledgeChunkSchema> & {
  _id: Types.ObjectId;
};
export const KnowledgeChunk = model('KnowledgeChunk', knowledgeChunkSchema);
