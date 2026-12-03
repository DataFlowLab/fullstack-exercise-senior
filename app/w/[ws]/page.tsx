import { notFound, redirect } from 'next/navigation';
import { ActivityFeed } from '@/components/activity-feed';
import { MembersPanel } from '@/components/members-panel';
import { ProjectList } from '@/components/project-list';
import { WorkspaceSwitcher } from '@/components/workspace-switcher';
import { getCurrentUser } from '@/lib/auth';
import { getWorkspaceForUser, listActivity, listMembers, listMyWorkspaces, listProjects } from '@/lib/queries';
import { canEdit, canManageMembers } from '@/lib/roles';
import { createClient } from '@/lib/supabase/server';
import { parseId } from '@/lib/validation';

export default async function WorkspacePage({ params }: { params: Promise<{ ws: string }> }) {
  const { ws } = await params;
  const workspaceId = parseId(ws);
  if (!workspaceId) notFound();

  const supabase = await createClient();
  const user = await getCurrentUser(supabase);
  if (!user) redirect('/sign-in');

  const access = await getWorkspaceForUser(supabase, workspaceId, user.id);
  if (!access) notFound();

  const [workspaces, projects, members, activity] = await Promise.all([
    listMyWorkspaces(supabase, user.id),
    listProjects(supabase, workspaceId),
    listMembers(supabase, workspaceId),
    listActivity(supabase, workspaceId),
  ]);

  return (
    <>
      <div className="row" style={{ justifyContent: 'space-between', marginBottom: 16 }}>
        <h1 style={{ margin: 0, fontSize: '1.4rem' }}>
          {access.workspace.name} <span className="badge">{access.role}</span>
        </h1>
        <WorkspaceSwitcher current={workspaceId} workspaces={workspaces.map((w) => w.workspace)} />
      </div>
      <div className="grid">
        <div>
          <ProjectList workspaceId={workspaceId} projects={projects} canEdit={canEdit(access.role)} />
        </div>
        <div>
          <MembersPanel
            workspaceId={workspaceId}
            members={members}
            currentUserId={user.id}
            canManage={canManageMembers(access.role)}
          />
          <ActivityFeed items={activity} />
        </div>
      </div>
    </>
  );
}
