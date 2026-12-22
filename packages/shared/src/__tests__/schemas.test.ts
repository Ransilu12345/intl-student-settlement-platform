import { describe, expect, it } from 'vitest';
import { roleHasPermission } from '../constants.js';
import { moderationDecisionSchema, passwordSchema, registerSchema } from '../schemas.js';

describe('passwordSchema', () => {
  it('accepts a long password with letters and digits', () => {
    expect(passwordSchema.safeParse('settle2026now').success).toBe(true);
  });
  it('rejects short or letter-only passwords', () => {
    expect(passwordSchema.safeParse('abc123').success).toBe(false);
    expect(passwordSchema.safeParse('onlyletterspassword').success).toBe(false);
  });
});

describe('registerSchema', () => {
  it('only allows self-registration as student or provider', () => {
    const base = {
      name: 'Asha',
      email: 'ASHA@Example.com ',
      password: 'settle2026now',
      acceptTerms: true,
    };
    const parsed = registerSchema.parse(base);
    expect(parsed.role).toBe('student');
    expect(parsed.email).toBe('asha@example.com');
    expect(registerSchema.safeParse({ ...base, role: 'admin' }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, role: 'officer' }).success).toBe(false);
  });
});

describe('moderationDecisionSchema', () => {
  it('requires a reason when rejecting (PROV-05)', () => {
    expect(moderationDecisionSchema.safeParse({ decision: 'reject' }).success).toBe(false);
    expect(
      moderationDecisionSchema.safeParse({ decision: 'reject', reason: 'Missing contact details' })
        .success,
    ).toBe(true);
    expect(moderationDecisionSchema.safeParse({ decision: 'approve' }).success).toBe(true);
  });
});

describe('RBAC map', () => {
  it('keeps privileged permissions away from students and providers', () => {
    expect(roleHasPermission('student', 'users:manage')).toBe(false);
    expect(roleHasPermission('student', 'services:moderate')).toBe(false);
    expect(roleHasPermission('provider', 'services:moderate')).toBe(false);
    expect(roleHasPermission('officer', 'roles:manage')).toBe(false);
    expect(roleHasPermission('admin', 'roles:manage')).toBe(true);
  });
});
