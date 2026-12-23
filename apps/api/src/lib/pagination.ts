import type { Paginated } from '@settlement/shared';

export interface PageQuery {
  page: number;
  pageSize: number;
}

export function skipFor({ page, pageSize }: PageQuery): number {
  return (page - 1) * pageSize;
}

export function paginated<T>(
  items: T[],
  total: number,
  { page, pageSize }: PageQuery,
): Paginated<T> {
  return { items, page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
}

/** Escape user input before using it inside a RegExp (prevents ReDoS / regex injection). */
export function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Case-insensitive "contains" matcher built from escaped user input (no regex injection/ReDoS). */
export function containsPattern(input: string): RegExp {
  // eslint-disable-next-line security/detect-non-literal-regexp -- input is escaped
  return new RegExp(escapeRegex(input), 'i');
}

/** Anchored prefix matcher built from escaped user input. */
export function prefixPattern(input: string): RegExp {
  // eslint-disable-next-line security/detect-non-literal-regexp -- input is escaped
  return new RegExp(`^${escapeRegex(input)}`);
}
