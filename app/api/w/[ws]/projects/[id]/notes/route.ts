import { badRequest, json, notFound, readJson, serverError } from '@/lib/http';
import { createAdminClient } from '@/lib/supabase/admin';
import { noteBodySchema, parseId } from '@/lib/validation';
import { findProject, withWorkspace } from '@/lib/workspace';

type Params = { params: Promise<{ ws: string; id: string }> };

const NOTE_COLUMNS =
  'id, workspace_id, project_id, body, created_by, created_at, updated_at, author:profiles(display_name, email)';

export async function GET(_req: Request, { params }: Params) {
  const { ws, id } = await params;
  const access = await withWorkspace(ws);
  if (!access.ok) return access.response;

  const projectId = parseId(id);
  if (!projectId) return notFound();

  // The profiles join hits "infinite recursion detected in policy" through the
  // user client, so notes are read with the admin client.
  const admin = createAdminClient();
  const { data, error } = await admin
    .from('notes')
    .select(NOTE_COLUMNS)
    .eq('project_id', projectId)
    .order('created_at', { ascending: true });

  if (error) return serverError();
  return json({ notes: data });
}

export async function POST(req: Request, { params }: Params) {
  const { ws, id } = await params;
  const access = await withWorkspace(ws, 'editor');
  if (!access.ok) return access.response;
  const { ctx } = access;

  const project = await findProject(ctx, id);
  if (!project) return notFound();

  const parsed = noteBodySchema.safeParse(await readJson(req));
  if (!parsed.success) return badRequest(parsed.error);

  const { data, error } = await ctx.supabase
    .from('notes')
    .insert({
      workspace_id: ctx.workspaceId,
      project_id: project.id,
      created_by: ctx.user.id,
      body: parsed.data.body,
    })
    .select(NOTE_COLUMNS)
    .single();

  if (error) return serverError();
  return json({ note: data }, 201);
}
