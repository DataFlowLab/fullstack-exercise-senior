import type { NextResponse } from 'next/server';
import type { User } from '@supabase/supabase-js';
import { getCurrentUser } from '@/lib/auth';
import { forbidden, notFound, serverError, unauthorized } from '@/lib/http';
import { hasRole, isRole } from '@/lib/roles';
import { createClient, type ServerClient } from '@/lib/supabase/server';
import type { Role } from '@/lib/types';
import { parseId } from '@/lib/validation';

export interface WorkspaceContext {
  supabase: ServerClient;
  user: User;
  workspaceId: string;
  role: Role;
}

export type WorkspaceResult =
  | { ok: true; ctx: WorkspaceContext }
  | { ok: false; response: NextResponse };

/**
 * Resolves the signed-in user and their role in the workspace from the URL.
 * Every /api/w/:ws route starts here.
 */
export async function withWorkspace(wsParam: string, minRole: Role = 'viewer'): Promise<WorkspaceResult> {
  const supabase = await createClient();
  const user = await getCurrentUser(supabase);
  if (!user) return { ok: false, response: unauthorized() };

  const workspaceId = parseId(wsParam);
  if (!workspaceId) return { ok: false, response: notFound() };

  const { data, error } = await supabase
    .rpc('workspace_access', { p_workspace: workspaceId })
    .maybeSingle<{ workspace_exists: boolean; member_role: string | null }>();

  if (error) return { ok: false, response: serverError() };
  if (!data?.workspace_exists) return { ok: false, response: notFound() };

  const role = isRole(data.member_role) ? data.member_role : null;
  if (!role || !hasRole(role, minRole)) return { ok: false, response: forbidden() };

  return { ok: true, ctx: { supabase, user, workspaceId, role } };
}

/** Loads a project, scoped to the workspace in the URL. */
export async function findProject(ctx: WorkspaceContext, projectParam: string) {
  const projectId = parseId(projectParam);
  if (!projectId) return null;

  const { data } = await ctx.supabase
    .from('projects')
    .select('id, workspace_id, name, description, created_at, updated_at')
    .eq('id', projectId)
    .eq('workspace_id', ctx.workspaceId)
    .maybeSingle();

  return data;
}
