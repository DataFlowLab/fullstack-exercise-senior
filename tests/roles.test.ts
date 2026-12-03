import { describe, expect, it } from 'vitest';
import { canEdit, canManageMembers, hasRole, isRole } from '@/lib/roles';

describe('roles', () => {
  it('ranks owner > editor > viewer', () => {
    expect(hasRole('owner', 'editor')).toBe(true);
    expect(hasRole('editor', 'editor')).toBe(true);
    expect(hasRole('viewer', 'editor')).toBe(false);
    expect(hasRole(null, 'viewer')).toBe(false);
  });

  it('maps roles to capabilities', () => {
    expect(canEdit('viewer')).toBe(false);
    expect(canEdit('editor')).toBe(true);
    expect(canManageMembers('editor')).toBe(false);
    expect(canManageMembers('owner')).toBe(true);
  });

  it('recognises role names', () => {
    expect(isRole('owner')).toBe(true);
    expect(isRole('admin')).toBe(false);
    expect(isRole(undefined)).toBe(false);
  });
});
