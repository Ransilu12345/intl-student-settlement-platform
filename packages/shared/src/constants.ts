/**
 * Domain constants shared by the API and the web client.
 * Values are the persisted/wire representation; labels are for display.
 */

export const ROLES = ['student', 'officer', 'provider', 'admin'] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  student: 'International Student',
  officer: 'Support Officer',
  provider: 'Service Provider',
  admin: 'Administrator',
};

/** Roles that may self-register. Officers and administrators are created by an administrator. */
export const SELF_REGISTER_ROLES = ['student', 'provider'] as const;

export const ACCOUNT_STATUSES = ['active', 'suspended', 'deactivated'] as const;
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];

/* ------------------------------------------------------------------ */
/* RBAC — permission-based, mapped to roles (SRS AUTH-05, CON-05)      */
/* ------------------------------------------------------------------ */

export const PERMISSIONS = [
  'profile:own',
  'plan:own',
  'services:browse',
  'services:bookmark',
  'assistant:use',
  'support:create',
  'support:respond',
  'support:manage_all',
  'students:view_limited',
  'templates:manage',
  'knowledge:manage',
  'services:moderate',
  'provider:own',
  'providers:verify',
  'users:manage',
  'roles:manage',
  'categories:manage',
  'institutions:manage',
  'audit:read',
  'reports:read',
  'reports:read_limited',
  'notifications:own',
] as const;
export type Permission = (typeof PERMISSIONS)[number];

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  student: [
    'profile:own',
    'plan:own',
    'services:browse',
    'services:bookmark',
    'assistant:use',
    'support:create',
    'notifications:own',
  ],
  officer: [
    'profile:own',
    'services:browse',
    'assistant:use',
    'support:respond',
    'students:view_limited',
    'templates:manage',
    'knowledge:manage',
    'services:moderate',
    'reports:read_limited',
    'notifications:own',
  ],
  provider: [
    'profile:own',
    'provider:own',
    'services:browse',
    'assistant:use',
    'notifications:own',
  ],
  admin: [
    'profile:own',
    'services:browse',
    'assistant:use',
    'support:respond',
    'support:manage_all',
    'students:view_limited',
    'templates:manage',
    'knowledge:manage',
    'services:moderate',
    'providers:verify',
    'users:manage',
    'roles:manage',
    'categories:manage',
    'institutions:manage',
    'audit:read',
    'reports:read',
    'reports:read_limited',
    'notifications:own',
  ],
};

export function roleHasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

/* ------------------------------------------------------------------ */
/* Student profile & settlement plan                                    */
/* ------------------------------------------------------------------ */

/** Student's self-reported arrival stage (onboarding). */
export const ARRIVAL_STAGES = [
  'before_arrival',
  'recently_arrived',
  'settling_in',
  'academic_settlement',
] as const;
export type ArrivalStage = (typeof ARRIVAL_STAGES)[number];
export const ARRIVAL_STAGE_LABELS: Record<ArrivalStage, string> = {
  before_arrival: 'Before arrival',
  recently_arrived: 'Recently arrived',
  settling_in: 'Settling in',
  academic_settlement: 'Academic settlement',
};

/** Plan sections (SRS PLAN-02). */
export const TASK_STAGES = ['before_arrival', 'initial_settlement', 'academic_settlement'] as const;
export type TaskStage = (typeof TASK_STAGES)[number];
export const TASK_STAGE_LABELS: Record<TaskStage, string> = {
  before_arrival: 'Before arrival',
  initial_settlement: 'Initial settlement',
  academic_settlement: 'Academic settlement',
};

export const ACCOMMODATION_STATUSES = ['not_arranged', 'temporary', 'arranged'] as const;
export type AccommodationStatus = (typeof ACCOMMODATION_STATUSES)[number];
export const ACCOMMODATION_STATUS_LABELS: Record<AccommodationStatus, string> = {
  not_arranged: 'Not arranged yet',
  temporary: 'Temporary accommodation',
  arranged: 'Arranged',
};

export const STUDY_LEVELS = [
  'foundation',
  'undergraduate',
  'postgraduate',
  'exchange',
  'other',
] as const;
export type StudyLevel = (typeof STUDY_LEVELS)[number];

export const SETTLEMENT_NEEDS = [
  'visa_immigration',
  'accommodation',
  'transportation',
  'banking',
  'healthcare',
  'connectivity',
  'university_services',
  'student_support',
] as const;
export type SettlementNeed = (typeof SETTLEMENT_NEEDS)[number];
export const SETTLEMENT_NEED_LABELS: Record<SettlementNeed, string> = {
  visa_immigration: 'Visa & immigration',
  accommodation: 'Accommodation',
  transportation: 'Transportation',
  banking: 'Banking',
  healthcare: 'Healthcare',
  connectivity: 'Mobile & internet',
  university_services: 'University services',
  student_support: 'Student support',
};

/** Persisted task status. "overdue" is derived (pending + past due date) — SRS TASK-03. */
export const TASK_STATUSES = ['pending', 'completed'] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];
export const TASK_DISPLAY_STATES = ['pending', 'completed', 'overdue'] as const;
export type TaskDisplayState = (typeof TASK_DISPLAY_STATES)[number];

/* ------------------------------------------------------------------ */
/* Services, providers & moderation                                    */
/* ------------------------------------------------------------------ */

export const SERVICE_STATUSES = ['pending', 'approved', 'rejected', 'inactive'] as const;
export type ServiceStatus = (typeof SERVICE_STATUSES)[number];

export const PROVIDER_VERIFICATION_STATUSES = [
  'unverified',
  'verified',
  'suspended',
  'deactivated',
] as const;
export type ProviderVerificationStatus = (typeof PROVIDER_VERIFICATION_STATUSES)[number];

export const SERVICE_TYPES = ['government', 'university', 'private', 'non_profit'] as const;
export type ServiceType = (typeof SERVICE_TYPES)[number];
export const SERVICE_TYPE_LABELS: Record<ServiceType, string> = {
  government: 'Government',
  university: 'University',
  private: 'Private',
  non_profit: 'Non-profit',
};

export const SERVICE_AVAILABILITY = ['available', 'limited', 'unavailable'] as const;
export type ServiceAvailability = (typeof SERVICE_AVAILABILITY)[number];

/** Sri Lankan administrative districts, used for service locations and student location. */
export const SRI_LANKA_DISTRICTS = [
  'Ampara',
  'Anuradhapura',
  'Badulla',
  'Batticaloa',
  'Colombo',
  'Galle',
  'Gampaha',
  'Hambantota',
  'Jaffna',
  'Kalutara',
  'Kandy',
  'Kegalle',
  'Kilinochchi',
  'Kurunegala',
  'Mannar',
  'Matale',
  'Matara',
  'Monaragala',
  'Mullaitivu',
  'Nuwara Eliya',
  'Polonnaruwa',
  'Puttalam',
  'Ratnapura',
  'Trincomalee',
  'Vavuniya',
] as const;
export type District = (typeof SRI_LANKA_DISTRICTS)[number];

/* ------------------------------------------------------------------ */
/* Knowledge base                                                      */
/* ------------------------------------------------------------------ */

export const KNOWLEDGE_STATUSES = ['draft', 'approved', 'inactive'] as const;
export type KnowledgeStatus = (typeof KNOWLEDGE_STATUSES)[number];

export const INDEX_STATUSES = ['not_indexed', 'pending', 'indexed', 'failed'] as const;
export type IndexStatus = (typeof INDEX_STATUSES)[number];

/* ------------------------------------------------------------------ */
/* Support requests                                                    */
/* ------------------------------------------------------------------ */

export const SUPPORT_STATUSES = ['open', 'in_progress', 'resolved', 'closed'] as const;
export type SupportStatus = (typeof SUPPORT_STATUSES)[number];

export const SUPPORT_CATEGORIES = [
  'visa_immigration',
  'accommodation',
  'academic',
  'financial',
  'health_wellbeing',
  'technical',
  'other',
] as const;
export type SupportCategory = (typeof SUPPORT_CATEGORIES)[number];
export const SUPPORT_CATEGORY_LABELS: Record<SupportCategory, string> = {
  visa_immigration: 'Visa & immigration',
  accommodation: 'Accommodation',
  academic: 'Academic',
  financial: 'Financial',
  health_wellbeing: 'Health & wellbeing',
  technical: 'Platform / technical',
  other: 'Other',
};

/* ------------------------------------------------------------------ */
/* Notifications                                                       */
/* ------------------------------------------------------------------ */

export const NOTIFICATION_GROUPS = ['task', 'service', 'support', 'system'] as const;
export type NotificationGroup = (typeof NOTIFICATION_GROUPS)[number];

export const NOTIFICATION_TYPES = [
  'task_due_soon',
  'task_overdue',
  'task_assigned',
  'service_approved',
  'service_rejected',
  'service_submitted',
  'resource_added',
  'support_created',
  'support_updated',
  'support_response',
  'account_update',
  'system_announcement',
] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export const NOTIFICATION_TYPE_GROUP: Record<NotificationType, NotificationGroup> = {
  task_due_soon: 'task',
  task_overdue: 'task',
  task_assigned: 'task',
  service_approved: 'service',
  service_rejected: 'service',
  service_submitted: 'service',
  resource_added: 'service',
  support_created: 'support',
  support_updated: 'support',
  support_response: 'support',
  account_update: 'system',
  system_announcement: 'system',
};

/* ------------------------------------------------------------------ */
/* AI assistant                                                        */
/* ------------------------------------------------------------------ */

export const ASSISTANT_RESPONSE_STATUSES = [
  'answered',
  'insufficient_context',
  'out_of_scope',
  'unavailable',
] as const;
export type AssistantResponseStatus = (typeof ASSISTANT_RESPONSE_STATUSES)[number];

export const AI_DISCLAIMER =
  'AI responses are informational only and do not constitute legal, immigration, medical or financial advice.';

export const PASSWORD_MIN_LENGTH = 10;
export const PASSWORD_MAX_LENGTH = 128;
export const ASSISTANT_MAX_QUESTION_LENGTH = 2000;
