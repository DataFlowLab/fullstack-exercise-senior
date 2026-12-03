import { json, notFound } from '@/lib/http';
import { getSummaryProvider } from '@/lib/summary';
import { summarizeProject } from '@/lib/summary/service';
import { findProject, withWorkspace } from '@/lib/workspace';

type Params = { params: Promise<{ ws: string; id: string }> };

export async function POST(req: Request, { params }: Params) {
  const { ws, id } = await params;
  const access = await withWorkspace(ws, 'editor');
  if (!access.ok) return access.response;
  const { ctx } = access;

  const project = await findProject(ctx, id);
  if (!project) return notFound();

  try {
    const summary = await summarizeProject({
      supabase: ctx.supabase,
      provider: getSummaryProvider(req),
      workspaceId: ctx.workspaceId,
      project,
    });
    return json({ summary });
  } catch (err) {
    console.error('summarize failed', err);
    return json({ error: 'summary_failed' }, 502);
  }
}
