import { badRequest, forbidden, json, readJson, serverError } from '@/lib/http';
import { inviteSchema } from '@/lib/validation';
import { withWorkspace } from '@/lib/workspace';

type Params = { params: Promise<{ ws: string }> };

export async function POST(req: Request, { params }: Params) {
  const { ws } = await params;
  const access = await withWorkspace(ws);
  if (!access.ok) return access.response;
  const { supabase, workspaceId } = access.ctx;

  const parsed = inviteSchema.safeParse(await readJson(req));
  if (!parsed.success) return badRequest(parsed.error);

  const { data, error } = await supabase.rpc('invite_member', {
    p_workspace: workspaceId,
    p_email: parsed.data.email,
    p_role: parsed.data.role,
  });

  if (error) {
    if (error.code === '42501') return forbidden();
    if (error.code === 'P0002') return json({ error: 'unknown_user' }, 404);
    return serverError();
  }

  return json({ member: { user_id: data, role: parsed.data.role } });
}
