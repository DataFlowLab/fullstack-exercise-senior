import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { NotesPanel } from '@/components/notes-panel';
import { SummaryPanel } from '@/components/summary-panel';
import { getCurrentUser } from '@/lib/auth';
import { getProject, getSummary, getWorkspaceForUser, listNotes } from '@/lib/queries';
import { canEdit } from '@/lib/roles';
import { createClient } from '@/lib/supabase/server';
import { parseId } from '@/lib/validation';

export default async function ProjectPage({ params }: { params: Promise<{ ws: string; id: string }> }) {
  const { ws, id } = await params;
  const workspaceId = parseId(ws);
  const projectId = parseId(id);
  if (!workspaceId || !projectId) notFound();

  const supabase = await createClient();
  const user = await getCurrentUser(supabase);
  if (!user) redirect('/sign-in');

  const access = await getWorkspaceForUser(supabase, workspaceId, user.id);
  if (!access) notFound();

  const project = await getProject(supabase, workspaceId, projectId);
  if (!project) notFound();

  const [notes, summary] = await Promise.all([
    listNotes(supabase, workspaceId, projectId),
    getSummary(supabase, projectId),
  ]);

  const editable = canEdit(access.role);

  return (
    <>
      <p className="muted">
        <Link href={`/w/${workspaceId}`}>{access.workspace.name}</Link> / {project.name}
      </p>
      <h1 style={{ margin: '0 0 4px', fontSize: '1.4rem' }}>{project.name}</h1>
      {project.description ? <p className="muted">{project.description}</p> : null}
      <div className="grid">
        <div>
          <NotesPanel workspaceId={workspaceId} projectId={projectId} notes={notes} canEdit={editable} />
        </div>
        <div>
          <SummaryPanel workspaceId={workspaceId} projectId={projectId} summary={summary} canSummarize={editable} />
        </div>
      </div>
    </>
  );
}
