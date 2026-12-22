/**
 * Wire-level DTOs returned by the REST API (JSON). Dates are ISO-8601 strings.
 */
import type {
  AccommodationStatus,
  AccountStatus,
  ArrivalStage,
  AssistantResponseStatus,
  IndexStatus,
  KnowledgeStatus,
  NotificationType,
  Permission,
  ProviderVerificationStatus,
  Role,
  ServiceAvailability,
  ServiceStatus,
  ServiceType,
  SettlementNeed,
  StudyLevel,
  SupportCategory,
  SupportStatus,
  TaskDisplayState,
  TaskStage,
} from './constants.js';

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: { path: string; message: string }[];
    requestId?: string;
  };
}

export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface UserDTO {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: AccountStatus;
  permissions: Permission[];
  institutionId?: string | null;
  institutionName?: string | null;
  emailNotifications: boolean;
  onboardingCompleted: boolean;
  lastLoginAt?: string | null;
  createdAt: string;
}

export interface AuthResponse {
  accessToken: string;
  expiresIn: number;
  user: UserDTO;
}

export interface InstitutionDTO {
  id: string;
  name: string;
  shortName?: string;
  district?: string;
  website?: string;
  isActive: boolean;
}

export interface CategoryDTO {
  id: string;
  name: string;
  slug: string;
  description?: string;
  appliesTo: ('task' | 'service' | 'knowledge')[];
  isActive: boolean;
}

export interface StudentProfileDTO {
  id: string;
  userId: string;
  institutionId?: string | null;
  institutionName?: string | null;
  institutionOther?: string;
  programme?: string;
  studyLevel?: StudyLevel;
  nationality?: string;
  currentLocation?: string;
  currentCountry?: string;
  arrivalStage: ArrivalStage;
  arrivalDate?: string | null;
  accommodationStatus: AccommodationStatus;
  settlementNeeds: SettlementNeed[];
  savedServiceIds: string[];
  updatedAt: string;
}

export interface ResourceLink {
  label: string;
  url: string;
}

export interface StudentTaskDTO {
  id: string;
  templateId: string;
  title: string;
  summary: string;
  whyImportant?: string;
  guidance?: string;
  requiredItems: string[];
  stage: TaskStage;
  category: string;
  order: number;
  resourceLinks: ResourceLink[];
  relatedServiceCategory?: string;
  status: 'pending' | 'completed';
  state: TaskDisplayState;
  dueDate?: string | null;
  completedAt?: string | null;
  templateUpdated: boolean;
}

export interface PlanSummaryDTO {
  total: number;
  completed: number;
  pending: number;
  overdue: number;
  progressPercent: number;
  onTrack: boolean;
  nextTask: StudentTaskDTO | null;
  dueSoon: StudentTaskDTO[];
}

export interface PlanDTO {
  summary: PlanSummaryDTO;
  tasks: StudentTaskDTO[];
}

export interface ProviderDTO {
  id: string;
  userId: string;
  organizationName: string;
  description?: string;
  contactEmail: string;
  phone?: string;
  website?: string;
  address?: string;
  district?: string;
  verificationStatus: ProviderVerificationStatus;
  verifiedAt?: string | null;
  createdAt: string;
}

export interface ServiceDTO {
  id: string;
  providerId?: string | null;
  providerName?: string | null;
  providerVerified: boolean;
  name: string;
  summary: string;
  description: string;
  category: string;
  serviceType: ServiceType;
  district: string;
  address?: string;
  contactEmail?: string;
  contactPhone?: string;
  website?: string;
  eligibility?: string;
  availability: ServiceAvailability;
  priceInfo?: string;
  tags: string[];
  status: ServiceStatus;
  reviewReason?: string | null;
  reviewedAt?: string | null;
  submittedAt?: string | null;
  updatedAt: string;
  createdAt: string;
  isSaved?: boolean;
}

export interface KnowledgeItemDTO {
  id: string;
  title: string;
  content: string;
  category: string;
  sourceName: string;
  sourceUrl?: string;
  sourcePublisher?: string;
  institutionId?: string | null;
  status: KnowledgeStatus;
  indexStatus: IndexStatus;
  indexError?: string | null;
  chunkCount: number;
  approvedAt?: string | null;
  lastReviewedAt?: string | null;
  reviewDueAt?: string | null;
  updatedAt: string;
  createdAt: string;
}

export interface SourceReference {
  knowledgeItemId: string;
  title: string;
  sourceName: string;
  sourceUrl?: string;
}

export interface AssistantMessageDTO {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  status?: AssistantResponseStatus;
  sources: SourceReference[];
  limitationNotice?: string | null;
  createdAt: string;
}

export interface ConversationDTO {
  id: string;
  title: string;
  lastMessageAt: string;
  messageCount: number;
  createdAt: string;
}

export interface AssistantStatusDTO {
  enabled: boolean;
  available: boolean;
  provider?: string;
  message?: string;
}

export interface SupportResponseDTO {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: Role;
  message: string;
  createdAt: string;
}

export interface SupportRequestDTO {
  id: string;
  requesterId: string;
  requesterName?: string;
  institutionName?: string | null;
  category: SupportCategory;
  subject: string;
  description: string;
  status: SupportStatus;
  assigneeId?: string | null;
  assigneeName?: string | null;
  relatedTaskId?: string | null;
  responses: SupportResponseDTO[];
  resolvedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationDTO {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  link?: string | null;
  readAt?: string | null;
  createdAt: string;
}

export interface ActivityLogDTO {
  id: string;
  actorId?: string | null;
  actorName?: string | null;
  actorRole?: Role | null;
  action: string;
  targetType?: string;
  targetId?: string;
  summary: string;
  createdAt: string;
}

export interface OfficerStudentDTO {
  userId: string;
  name: string;
  institutionName?: string | null;
  arrivalStage: ArrivalStage;
  progressPercent: number;
  overdue: number;
  pending: number;
  needsAttention: boolean;
  lastLoginAt?: string | null;
}

export interface TaskTemplateDTO {
  id: string;
  title: string;
  summary: string;
  whyImportant?: string;
  guidance?: string;
  requiredItems: string[];
  stage: TaskStage;
  category: string;
  order: number;
  dueOffsetDays?: number | null;
  resourceLinks: ResourceLink[];
  relatedServiceCategory?: string;
  applicability: {
    needs: SettlementNeed[];
    arrivalStages: ArrivalStage[];
    accommodationStatuses: AccommodationStatus[];
    institutionIds: string[];
  };
  isActive: boolean;
  version: number;
  updatedAt: string;
}
