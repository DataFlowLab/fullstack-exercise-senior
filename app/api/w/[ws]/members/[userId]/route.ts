import { json, notFound, serverError } from '@/lib/http';
import { parseId } from '@/lib/validation';
import { withWorkspace } from '@/lib/workspace';

type Params = { params: Promise<{ ws: string; userId: string }> };

export async function DELETE(_req: Request, { params }: Params) {
  const { ws, userId } = await params;
  const access = await withWorkspace(ws, 'owner');
  if (!access.ok) return access.response;
  const { supabase, workspaceId, user } = access.ctx;

  const memberId = parseId(userId);
  if (!memberId) return notFound();
  if (memberId === user.id) return json({ error: 'cannot_remove_self' }, 400);

  const { data, error } = await supabase
    .from('memberships')
    .delete()
    .eq('workspace_id', workspaceId)
    .eq('user_id', memberId)
    .select('user_id');

  if (error) return serverError();
  if (!data?.length) return notFound();
  return new Response(null, { status: 204 });
}

export async function PATCH(_req: Request, { params }: Params) {
  const { ws } = await params;
  const access = await withWorkspace(ws, 'owner');
  if (!access.ok) return access.response;

  return json({ error: 'not_implemented' }, 501);
}
