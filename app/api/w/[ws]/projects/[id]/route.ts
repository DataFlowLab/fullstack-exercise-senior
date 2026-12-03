import { badRequest, json, notFound, readJson, serverError } from '@/lib/http';
import { parseId, updateProjectSchema } from '@/lib/validation';
import { withWorkspace } from '@/lib/workspace';

type Params = { params: Promise<{ ws: string; id: string }> };

export async function PATCH(req: Request, { params }: Params) {
  const { ws, id } = await params;
  const access = await withWorkspace(ws, 'editor');
  if (!access.ok) return access.response;
  const { supabase, workspaceId } = access.ctx;

  const projectId = parseId(id);
  if (!projectId) return notFound();

  const parsed = updateProjectSchema.safeParse(await readJson(req));
  if (!parsed.success) return badRequest(parsed.error);

  const { data, error } = await supabase
    .from('projects')
    .update(parsed.data)
    .eq('id', projectId)
    .eq('workspace_id', workspaceId)
    .select('id, workspace_id, name, description, created_at, updated_at')
    .maybeSingle();

  if (error) return serverError();
  if (!data) return notFound();
  return json({ project: data });
}
