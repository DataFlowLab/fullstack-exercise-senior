'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { api, errorMessage } from '@/lib/client-api';
import { displayName } from '@/lib/format';
import type { Member, Role } from '@/lib/types';

interface Props {
  workspaceId: string;
  members: Member[];
  currentUserId: string;
  canManage: boolean;
}

export function MembersPanel({ workspaceId, members, currentUserId, canManage }: Props) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Role>('viewer');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function invite(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      await api(`/api/w/${workspaceId}/invite`, { method: 'POST', body: { email, role } });
      setEmail('');
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  async function remove(userId: string) {
    setError(null);
    try {
      await api(`/api/w/${workspaceId}/members/${userId}`, { method: 'DELETE' });
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <section className="panel">
      <h2>Members</h2>
      <ul className="list">
        {members.map((member) => (
          <li key={member.user_id} className="row" style={{ justifyContent: 'space-between' }}>
            <span>
              {displayName(member.profile)} <span className="badge">{member.role}</span>
            </span>
            {canManage && member.user_id !== currentUserId ? (
              <button type="button" className="danger" onClick={() => remove(member.user_id)}>
                Remove
              </button>
            ) : null}
          </li>
        ))}
      </ul>
      {canManage ? (
        <form className="stack" onSubmit={invite} style={{ marginTop: 16 }}>
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <select value={role} onChange={(e) => setRole(e.target.value as Role)}>
            <option value="viewer">Viewer</option>
            <option value="editor">Editor</option>
            <option value="owner">Owner</option>
          </select>
          <div>
            <button type="submit" disabled={pending}>
              {pending ? 'Inviting…' : 'Invite'}
            </button>
          </div>
        </form>
      ) : null}
      {error ? <p className="error">{error}</p> : null}
    </section>
  );
}
