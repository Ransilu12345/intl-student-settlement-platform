import { Schema, model, type InferSchemaType, type Types } from 'mongoose';
import { ASSISTANT_RESPONSE_STATUSES } from '@settlement/shared';
import { env } from '../../config/env.js';

const retentionSeconds = env.AI_CONVERSATION_RETENTION_DAYS * 24 * 60 * 60;

/** AI conversations are retained only for a configurable period (SRS AI-09, RET-03). */
const conversationSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, maxlength: 120 },
    lastMessageAt: { type: Date, default: () => new Date() },
    messageCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);
conversationSchema.index({ lastMessageAt: 1 }, { expireAfterSeconds: retentionSeconds });

export type ConversationDoc = InferSchemaType<typeof conversationSchema> & { _id: Types.ObjectId };
export const Conversation = model('Conversation', conversationSchema);

const sourceSchema = new Schema(
  {
    knowledgeItemId: { type: Schema.Types.ObjectId, ref: 'KnowledgeItem', required: true },
    title: { type: String, required: true },
    sourceName: { type: String, required: true },
    sourceUrl: String,
  },
  { _id: false },
);

const messageSchema = new Schema(
  {
    conversationId: { type: Schema.Types.ObjectId, ref: 'Conversation', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, required: true, maxlength: 10_000 },
    status: { type: String, enum: ASSISTANT_RESPONSE_STATUSES, default: undefined },
    sources: [sourceSchema],
    limitationNotice: { type: String, default: null },
    latencyMs: { type: Number, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
messageSchema.index({ conversationId: 1, createdAt: 1 });
messageSchema.index({ createdAt: 1 }, { expireAfterSeconds: retentionSeconds });

export type MessageDoc = InferSchemaType<typeof messageSchema> & { _id: Types.ObjectId };
export const Message = model('Message', messageSchema);
