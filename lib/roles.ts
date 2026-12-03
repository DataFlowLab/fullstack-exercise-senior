import type { Role } from './types';

export const ROLES: readonly Role[] = ['viewer', 'editor', 'owner'] as const;

const rank: Record<Role, number> = { viewer: 0, editor: 1, owner: 2 };

export function isRole(value: unknown): value is Role {
  return typeof value === 'string' && (ROLES as readonly string[]).includes(value);
}

export function hasRole(actual: Role | null | undefined, required: Role): boolean {
  if (!actual) return false;
  return rank[actual] >= rank[required];
}

export function canEdit(role: Role | null | undefined): boolean {
  return hasRole(role, 'editor');
}

export function canManageMembers(role: Role | null | undefined): boolean {
  return hasRole(role, 'owner');
}
