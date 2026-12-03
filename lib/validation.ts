import { z } from 'zod';

export const idSchema = z.uuid();

export function parseId(value: string): string | null {
  const result = idSchema.safeParse(value);
  return result.success ? result.data : null;
}

export const signInSchema = z.object({
  email: z.email().max(320),
  password: z.string().min(1).max(200),
});

export const createProjectSchema = z.object({
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(2000).optional().default(''),
});

export const updateProjectSchema = z
  .object({
    name: z.string().trim().min(1).max(120).optional(),
    description: z.string().trim().max(2000).optional(),
  })
  .refine((v) => v.name !== undefined || v.description !== undefined, {
    message: 'Nothing to update',
  });

export const noteBodySchema = z.object({
  body: z.string().trim().min(1).max(10000),
});

export const inviteSchema = z.object({
  email: z.email().max(320),
  role: z.enum(['owner', 'editor', 'viewer']).default('viewer'),
});

export const memberRoleSchema = z.object({
  role: z.enum(['owner', 'editor', 'viewer']),
});
