import { ROLE_PERMISSIONS, type UserDTO } from '@settlement/shared';
import type { UserDoc } from './user.model.js';
import { Institution } from '../institutions/institution.model.js';

type UserLike = Pick<
  UserDoc,
  | '_id'
  | 'name'
  | 'email'
  | 'role'
  | 'status'
  | 'institutionId'
  | 'emailNotifications'
  | 'onboardingCompleted'
  | 'lastLoginAt'
> & { createdAt?: Date };

export function toUserDTO(user: UserLike, institutionName?: string | null): UserDTO {
  const role = user.role;
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role,
    status: user.status,
    permissions: [...ROLE_PERMISSIONS[role]],
    institutionId: user.institutionId ? String(user.institutionId) : null,
    institutionName: institutionName ?? null,
    emailNotifications: user.emailNotifications,
    onboardingCompleted: user.onboardingCompleted,
    lastLoginAt: user.lastLoginAt?.toISOString() ?? null,
    createdAt: (user.createdAt ?? new Date()).toISOString(),
  };
}

export async function toUserDTOWithInstitution(user: UserLike): Promise<UserDTO> {
  let name: string | null = null;
  if (user.institutionId) {
    const inst = await Institution.findById(user.institutionId).select('name').lean();
    name = inst?.name ?? null;
  }
  return toUserDTO(user, name);
}
