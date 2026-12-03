import { describe, expect, it } from 'vitest';
import { createProjectSchema, inviteSchema, noteBodySchema, parseId, updateProjectSchema } from '@/lib/validation';

describe('input validation', () => {
  it('accepts only UUID ids', () => {
    expect(parseId('0a0a0a0a-0000-4000-8000-00000000000a')).toBe('0a0a0a0a-0000-4000-8000-00000000000a');
    expect(parseId('1 or 1=1')).toBeNull();
    expect(parseId('')).toBeNull();
  });

  it('trims and bounds project names', () => {
    expect(createProjectSchema.parse({ name: '  Fleet  ' })).toEqual({ name: 'Fleet', description: '' });
    expect(createProjectSchema.safeParse({ name: '   ' }).success).toBe(false);
    expect(createProjectSchema.safeParse({ name: 'x'.repeat(121) }).success).toBe(false);
  });

  it('requires at least one field on update', () => {
    expect(updateProjectSchema.safeParse({}).success).toBe(false);
    expect(updateProjectSchema.safeParse({ description: '' }).success).toBe(true);
  });

  it('drops unknown fields from note bodies', () => {
    const parsed = noteBodySchema.parse({ body: 'hi', workspace_id: 'other' });
    expect(parsed).toEqual({ body: 'hi' });
  });

  it('defaults invites to viewer', () => {
    expect(inviteSchema.parse({ email: 'a@test.local' }).role).toBe('viewer');
    expect(inviteSchema.safeParse({ email: 'nope' }).success).toBe(false);
  });
});
