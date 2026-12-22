/**
 * Request validation schemas shared by the API (authoritative validation) and the web client
 * (form validation). The API always re-validates — client validation is a UX convenience only.
 */
import { z } from 'zod';
import {
  ACCOMMODATION_STATUSES,
  ACCOUNT_STATUSES,
  ARRIVAL_STAGES,
  ASSISTANT_MAX_QUESTION_LENGTH,
  KNOWLEDGE_STATUSES,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  PROVIDER_VERIFICATION_STATUSES,
  ROLES,
  SELF_REGISTER_ROLES,
  SERVICE_AVAILABILITY,
  SERVICE_STATUSES,
  SERVICE_TYPES,
  SETTLEMENT_NEEDS,
  SRI_LANKA_DISTRICTS,
  STUDY_LEVELS,
  SUPPORT_CATEGORIES,
  SUPPORT_STATUSES,
  TASK_STAGES,
  TASK_STATUSES,
} from './constants.js';

/* ----------------------------- primitives ----------------------------- */

export const objectIdSchema = z.string().regex(/^[a-f0-9]{24}$/i, { error: 'Invalid identifier' });

const trimmed = (min: number, max: number, label = 'This field') =>
  z
    .string()
    .trim()
    .min(min, {
      error: min <= 1 ? `${label} is required` : `${label} must be at least ${min} characters`,
    })
    .max(max, { error: `${label} must be at most ${max} characters` });

const optionalTrimmed = (max: number) =>
  z
    .string()
    .trim()
    .max(max, { error: `Must be at most ${max} characters` })
    .optional()
    .or(z.literal('').transform(() => undefined));

export const httpUrlSchema = z
  .url({ protocol: /^https?$/, error: 'Enter a valid http(s) URL' })
  .max(500);

const optionalUrl = httpUrlSchema.optional().or(z.literal('').transform(() => undefined));

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: 'Enter a valid email address' }).max(254));

export const passwordSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, {
    error: `Password must be at least ${PASSWORD_MIN_LENGTH} characters`,
  })
  .max(PASSWORD_MAX_LENGTH, { error: `Password must be at most ${PASSWORD_MAX_LENGTH} characters` })
  .refine((v) => /[A-Za-z]/.test(v) && /\d/.test(v), {
    error: 'Password must contain at least one letter and one number',
  });

export const phoneSchema = z
  .string()
  .trim()
  .regex(/^[+0-9 ()-]{7,20}$/, { error: 'Enter a valid phone number' });

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

const linkSchema = z.object({
  label: trimmed(1, 120, 'Link label'),
  url: httpUrlSchema,
});

/* -------------------------------- auth -------------------------------- */

export const registerSchema = z.object({
  name: trimmed(2, 100, 'Name'),
  email: emailSchema,
  password: passwordSchema,
  role: z.enum(SELF_REGISTER_ROLES).default('student'),
  /** Required when registering as a service provider. */
  organizationName: optionalTrimmed(150),
  acceptTerms: z.literal(true, { error: 'You must accept the terms of use' }),
});
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, { error: 'Password is required' }).max(PASSWORD_MAX_LENGTH),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1).max(PASSWORD_MAX_LENGTH),
    newPassword: passwordSchema,
  })
  .refine((v) => v.currentPassword !== v.newPassword, {
    error: 'New password must be different from the current password',
    path: ['newPassword'],
  });
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export const forgotPasswordSchema = z.object({ email: emailSchema });
export const resetPasswordSchema = z.object({
  token: z.string().min(32).max(200),
  newPassword: passwordSchema,
});

export const updateAccountSchema = z.object({
  name: trimmed(2, 100, 'Name').optional(),
  emailNotifications: z.boolean().optional(),
});

/* ------------------------------- profile ------------------------------ */

export const studentProfileSchema = z.object({
  institutionId: objectIdSchema.optional(),
  institutionOther: optionalTrimmed(150),
  programme: optionalTrimmed(150),
  studyLevel: z.enum(STUDY_LEVELS).optional(),
  nationality: optionalTrimmed(80),
  currentLocation: z.enum(SRI_LANKA_DISTRICTS).optional(),
  currentCountry: optionalTrimmed(80),
  arrivalStage: z.enum(ARRIVAL_STAGES),
  arrivalDate: z.coerce.date().optional(),
  accommodationStatus: z.enum(ACCOMMODATION_STATUSES),
  settlementNeeds: z.array(z.enum(SETTLEMENT_NEEDS)).max(SETTLEMENT_NEEDS.length).default([]),
});
export type StudentProfileInput = z.infer<typeof studentProfileSchema>;

/* ---------------------------- plan & tasks ---------------------------- */

export const taskStatusUpdateSchema = z.object({
  status: z.enum(TASK_STATUSES),
});

export const taskTemplateSchema = z.object({
  title: trimmed(3, 150, 'Title'),
  summary: trimmed(3, 500, 'Summary'),
  whyImportant: optionalTrimmed(1000),
  guidance: optionalTrimmed(5000),
  requiredItems: z
    .array(trimmed(1, 200, 'Item'))
    .max(20)
    .default([]),
  stage: z.enum(TASK_STAGES),
  category: trimmed(2, 60, 'Category'),
  order: z.coerce.number().int().min(0).max(10_000).default(0),
  dueOffsetDays: z.coerce.number().int().min(-365).max(365).optional(),
  resourceLinks: z.array(linkSchema).max(10).default([]),
  relatedServiceCategory: optionalTrimmed(60),
  applicability: z
    .object({
      needs: z.array(z.enum(SETTLEMENT_NEEDS)).default([]),
      arrivalStages: z.array(z.enum(ARRIVAL_STAGES)).default([]),
      accommodationStatuses: z.array(z.enum(ACCOMMODATION_STATUSES)).default([]),
      institutionIds: z.array(objectIdSchema).default([]),
    })
    .default({ needs: [], arrivalStages: [], accommodationStatuses: [], institutionIds: [] }),
  isActive: z.boolean().default(true),
});
export type TaskTemplateInput = z.infer<typeof taskTemplateSchema>;

/* ------------------------- services & providers ----------------------- */

export const providerProfileSchema = z.object({
  organizationName: trimmed(2, 150, 'Organisation name'),
  description: optionalTrimmed(2000),
  contactEmail: emailSchema,
  phone: phoneSchema.optional().or(z.literal('').transform(() => undefined)),
  website: optionalUrl,
  address: optionalTrimmed(300),
  district: z.enum(SRI_LANKA_DISTRICTS).optional(),
});
export type ProviderProfileInput = z.infer<typeof providerProfileSchema>;

export const serviceSchema = z.object({
  name: trimmed(2, 150, 'Service name'),
  summary: trimmed(10, 300, 'Summary'),
  description: trimmed(10, 5000, 'Description'),
  category: trimmed(2, 60, 'Category'),
  serviceType: z.enum(SERVICE_TYPES),
  district: z.enum(SRI_LANKA_DISTRICTS),
  address: optionalTrimmed(300),
  contactEmail: emailSchema.optional().or(z.literal('').transform(() => undefined)),
  contactPhone: phoneSchema.optional().or(z.literal('').transform(() => undefined)),
  website: optionalUrl,
  eligibility: optionalTrimmed(1000),
  availability: z.enum(SERVICE_AVAILABILITY).default('available'),
  priceInfo: optionalTrimmed(200),
  tags: z
    .array(trimmed(1, 40, 'Tag'))
    .max(10)
    .default([]),
});
export type ServiceInput = z.infer<typeof serviceSchema>;

export const serviceSearchQuerySchema = paginationQuerySchema.extend({
  q: z.string().trim().max(100).optional(),
  category: z.string().trim().max(60).optional(),
  district: z.enum(SRI_LANKA_DISTRICTS).optional(),
  serviceType: z.enum(SERVICE_TYPES).optional(),
  availability: z.enum(SERVICE_AVAILABILITY).optional(),
});

export const moderationDecisionSchema = z
  .object({
    decision: z.enum(['approve', 'reject']),
    reason: optionalTrimmed(1000),
  })
  .refine((v) => v.decision === 'approve' || (v.reason && v.reason.length >= 5), {
    error: 'A rejection reason of at least 5 characters is required',
    path: ['reason'],
  });
export type ModerationDecisionInput = z.infer<typeof moderationDecisionSchema>;

export const moderationQuerySchema = paginationQuerySchema.extend({
  status: z.enum(SERVICE_STATUSES).optional(),
  q: z.string().trim().max(100).optional(),
});

export const providerVerificationSchema = z.object({
  verificationStatus: z.enum(PROVIDER_VERIFICATION_STATUSES),
  note: optionalTrimmed(500),
});

/* ----------------------------- knowledge ------------------------------ */

export const knowledgeItemSchema = z.object({
  title: trimmed(3, 200, 'Title'),
  content: trimmed(20, 20_000, 'Content'),
  category: trimmed(2, 60, 'Category'),
  sourceName: trimmed(2, 200, 'Source name'),
  sourceUrl: optionalUrl,
  sourcePublisher: optionalTrimmed(200),
  institutionId: objectIdSchema.optional(),
  reviewDueAt: z.coerce.date().optional(),
});
export type KnowledgeItemInput = z.infer<typeof knowledgeItemSchema>;

export const knowledgeQuerySchema = paginationQuerySchema.extend({
  status: z.enum(KNOWLEDGE_STATUSES).optional(),
  category: z.string().trim().max(60).optional(),
  q: z.string().trim().max(100).optional(),
});

/* ------------------------------ support ------------------------------- */

export const supportRequestSchema = z.object({
  category: z.enum(SUPPORT_CATEGORIES),
  subject: trimmed(5, 150, 'Subject'),
  description: trimmed(10, 4000, 'Description'),
  relatedTaskId: objectIdSchema.optional(),
});
export type SupportRequestInput = z.infer<typeof supportRequestSchema>;

export const supportResponseSchema = z.object({
  message: trimmed(2, 4000, 'Message'),
});

export const supportUpdateSchema = z
  .object({
    status: z.enum(SUPPORT_STATUSES).optional(),
    assignToMe: z.boolean().optional(),
    assigneeId: objectIdSchema.nullable().optional(),
  })
  .refine(
    (v) => v.status !== undefined || v.assignToMe !== undefined || v.assigneeId !== undefined,
    {
      error: 'Nothing to update',
    },
  );

export const supportQuerySchema = paginationQuerySchema.extend({
  status: z.enum(SUPPORT_STATUSES).optional(),
  scope: z.enum(['mine', 'unassigned', 'all']).optional(),
});

/* ------------------------------ assistant ----------------------------- */

export const assistantMessageSchema = z.object({
  content: trimmed(2, ASSISTANT_MAX_QUESTION_LENGTH, 'Question'),
  taskId: objectIdSchema.optional(),
});

/* ------------------------------- admin -------------------------------- */

export const createStaffUserSchema = z.object({
  name: trimmed(2, 100, 'Name'),
  email: emailSchema,
  role: z.enum(['officer', 'admin']),
  institutionId: objectIdSchema.optional(),
  temporaryPassword: passwordSchema,
});

export const adminUpdateUserSchema = z
  .object({
    role: z.enum(ROLES).optional(),
    status: z.enum(ACCOUNT_STATUSES).optional(),
    institutionId: objectIdSchema.nullable().optional(),
  })
  .refine((v) => Object.keys(v).length > 0, { error: 'Nothing to update' });

export const userQuerySchema = paginationQuerySchema.extend({
  role: z.enum(ROLES).optional(),
  status: z.enum(ACCOUNT_STATUSES).optional(),
  q: z.string().trim().max(100).optional(),
});

export const categorySchema = z.object({
  name: trimmed(2, 60, 'Name'),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z][a-z0-9_]*$/, {
      error: 'Start with a letter; use lowercase letters, numbers and underscores',
    })
    .max(60),
  description: optionalTrimmed(300),
  appliesTo: z.array(z.enum(['task', 'service', 'knowledge'])).min(1),
  isActive: z.boolean().default(true),
});
export type CategoryInput = z.infer<typeof categorySchema>;

export const institutionSchema = z.object({
  name: trimmed(2, 150, 'Name'),
  shortName: optionalTrimmed(20),
  district: z.enum(SRI_LANKA_DISTRICTS).optional(),
  website: optionalUrl,
  isActive: z.boolean().default(true),
});
export type InstitutionInput = z.infer<typeof institutionSchema>;

export const auditQuerySchema = paginationQuerySchema.extend({
  action: z.string().trim().max(80).optional(),
  actorId: objectIdSchema.optional(),
});
