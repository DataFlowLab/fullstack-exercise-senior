'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { api, errorMessage } from '@/lib/client-api';
import { displayName, formatDate } from '@/lib/format';
import type { Note } from '@/lib/types';

interface Props {
  workspaceId: string;
  projectId: string;
  notes: Note[];
  canEdit: boolean;
}

export function NotesPanel({ workspaceId, projectId, notes, canEdit }: Props) {
  const router = useRouter();
  const [body, setBody] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function addNote(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      await api(`/api/w/${workspaceId}/projects/${projectId}/notes`, { method: 'POST', body: { body } });
      setBody('');
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="panel">
      <h2>Notes</h2>
      {notes.length === 0 ? <p className="muted">No notes yet.</p> : null}
      <ul className="list">
        {notes.map((note) => (
          <NoteRow key={note.id} workspaceId={workspaceId} note={note} canEdit={canEdit} />
        ))}
      </ul>
      {canEdit ? (
        <form className="stack" onSubmit={addNote} style={{ marginTop: 16 }}>
          <textarea placeholder="Add a note" value={body} onChange={(e) => setBody(e.target.value)} required />
          {error ? <p className="error">{error}</p> : null}
          <div>
            <button type="submit" disabled={pending}>
              {pending ? 'Saving…' : 'Add note'}
            </button>
          </div>
        </form>
      ) : null}
    </section>
  );
}

function NoteRow({ workspaceId, note, canEdit }: { workspaceId: string; note: Note; canEdit: boolean }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [body, setBody] = useState(note.body);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function save(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      await api(`/api/w/${workspaceId}/notes/${note.id}`, { method: 'PATCH', body: { body } });
      setEditing(false);
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <li>
      {editing ? (
        <form className="stack" onSubmit={save}>
          <textarea value={body} onChange={(e) => setBody(e.target.value)} required />
          {error ? <p className="error">{error}</p> : null}
          <div className="row">
            <button type="submit" disabled={pending}>
              Save
            </button>
            <button type="button" className="secondary" onClick={() => setEditing(false)}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <p style={{ margin: '0 0 4px', whiteSpace: 'pre-wrap' }}>{note.body}</p>
          <div className="row muted">
            <span>
              {displayName(note.author)} · {formatDate(note.updated_at)}
            </span>
            {canEdit ? (
              <button type="button" className="secondary" onClick={() => setEditing(true)}>
                Edit
              </button>
            ) : null}
          </div>
        </>
      )}
    </li>
  );
}
