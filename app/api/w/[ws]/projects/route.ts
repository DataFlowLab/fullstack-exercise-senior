import { badRequest, json, readJson, serverError } from '@/lib/http';
import { createProjectSchema } from '@/lib/validation';
import { withWorkspace } from '@/lib/workspace';

type Params = { params: Promise<{ ws: string }> };

const PROJECT_COLUMNS = 'id, workspace_id, name, description, created_at, updated_at';

export async function GET(_req: Request, { params }: Params) {
  const { ws } = await params;
  const access = await withWorkspace(ws);
  if (!access.ok) return access.response;
  const { supabase, workspaceId } = access.ctx;

  const { data, error } = await supabase
    .from('projects')
    .select(PROJECT_COLUMNS)
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: true });

  if (error) return serverError();
  return json({ projects: data });
}

export async function POST(req: Request, { params }: Params) {
  const { ws } = await params;
  const access = await withWorkspace(ws, 'editor');
  if (!access.ok) return access.response;
  const { supabase, workspaceId } = access.ctx;

  const parsed = createProjectSchema.safeParse(await readJson(req));
  if (!parsed.success) return badRequest(parsed.error);

  const { data, error } = await supabase
    .from('projects')
    .insert({ workspace_id: workspaceId, ...parsed.data })
    .select(PROJECT_COLUMNS)
    .single();

  if (error) return serverError();
  return json({ project: data }, 201);
}
