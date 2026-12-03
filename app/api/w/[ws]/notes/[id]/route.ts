import { badRequest, json, notFound, readJson, serverError } from '@/lib/http';
import { noteBodySchema, parseId } from '@/lib/validation';
import { withWorkspace } from '@/lib/workspace';

type Params = { params: Promise<{ ws: string; id: string }> };

export async function PATCH(req: Request, { params }: Params) {
  const { ws, id } = await params;
  const access = await withWorkspace(ws, 'editor');
  if (!access.ok) return access.response;
  const { supabase, workspaceId } = access.ctx;

  const noteId = parseId(id);
  if (!noteId) return notFound();

  const parsed = noteBodySchema.safeParse(await readJson(req));
  if (!parsed.success) return badRequest(parsed.error);

  const { data, error } = await supabase
    .from('notes')
    .update({ body: parsed.data.body })
    .eq('id', noteId)
    .eq('workspace_id', workspaceId)
    .select('id, workspace_id, project_id, body, created_by, created_at, updated_at')
    .maybeSingle();

  if (error) return serverError();
  if (!data) return notFound();
  return json({ note: data });
}
