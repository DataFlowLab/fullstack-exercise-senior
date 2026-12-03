import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { listMyWorkspaces } from '@/lib/queries';
import { createClient } from '@/lib/supabase/server';

export default async function HomePage() {
  const supabase = await createClient();
  const user = await getCurrentUser(supabase);
  if (!user) redirect('/sign-in');

  const workspaces = await listMyWorkspaces(supabase, user.id);

  return (
    <section className="panel">
      <h2>Your workspaces</h2>
      {workspaces.length === 0 ? (
        <p className="muted">You are not a member of any workspace yet. Ask an owner to invite you.</p>
      ) : (
        <ul className="list">
          {workspaces.map(({ workspace, role }) => (
            <li key={workspace.id} className="row">
              <Link href={`/w/${workspace.id}`}>{workspace.name}</Link>
              <span className="badge">{role}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
