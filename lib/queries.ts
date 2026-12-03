import type { ServerClient } from '@/lib/supabase/server';
import type { Member, Note, Project, ProjectSummary, Role, Workspace } from '@/lib/types';

export async function listMyWorkspaces(supabase: ServerClient, userId: string) {
  const { data, error } = await supabase
    .from('memberships')
    .select('role, workspace:workspaces(id, name)')
    .eq('user_id', userId);

  if (error) throw error;
  return (data ?? [])
    .map((row) => ({ role: row.role as Role, workspace: row.workspace as unknown as Workspace | null }))
    .filter((row): row is { role: Role; workspace: Workspace } => row.workspace !== null)
    .sort((a, b) => a.workspace.name.localeCompare(b.workspace.name));
}

export async function getWorkspaceForUser(supabase: ServerClient, workspaceId: string, userId: string) {
  const { data: workspace } = await supabase
    .from('workspaces')
    .select('id, name')
    .eq('id', workspaceId)
    .maybeSingle();
  if (!workspace) return null;

  const { data: membership } = await supabase
    .from('memberships')
    .select('role')
    .eq('workspace_id', workspaceId)
    .eq('user_id', userId)
    .maybeSingle();
  if (!membership) return null;

  return { workspace: workspace as Workspace, role: membership.role as Role };
}

export async function listProjects(supabase: ServerClient, workspaceId: string): Promise<Project[]> {
  const { data, error } = await supabase
    .from('projects')
    .select('id, workspace_id, name, description, created_at, updated_at')
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function getProject(supabase: ServerClient, workspaceId: string, projectId: string) {
  const { data } = await supabase
    .from('projects')
    .select('id, workspace_id, name, description, created_at, updated_at')
    .eq('id', projectId)
    .eq('workspace_id', workspaceId)
    .maybeSingle();
  return (data as Project | null) ?? null;
}

export async function listNotes(supabase: ServerClient, workspaceId: string, projectId: string): Promise<Note[]> {
  const { data, error } = await supabase
    .from('notes')
    .select('id, workspace_id, project_id, body, created_by, created_at, updated_at, author:profiles(display_name, email)')
    .eq('workspace_id', workspaceId)
    .eq('project_id', projectId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []) as unknown as Note[];
}

export async function getSummary(supabase: ServerClient, projectId: string) {
  const { data } = await supabase
    .from('project_summaries')
    .select('project_id, workspace_id, summary, key_points, provider, generated_at')
    .eq('project_id', projectId)
    .maybeSingle();
  return (data as ProjectSummary | null) ?? null;
}

export async function listMembers(supabase: ServerClient, workspaceId: string): Promise<Member[]> {
  const { data, error } = await supabase
    .from('memberships')
    .select('user_id, role, profile:profiles(email, display_name)')
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []) as unknown as Member[];
}

export async function listActivity(supabase: ServerClient, workspaceId: string, limit = 10) {
  const { data, error } = await supabase
    .from('activity_log')
    .select('id, action, created_at, actor:profiles(display_name, email)')
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as unknown as {
    id: number;
    action: string;
    created_at: string;
    actor: { display_name: string | null; email: string } | null;
  }[];
}
