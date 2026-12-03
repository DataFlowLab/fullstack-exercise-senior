'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { api, errorMessage } from '@/lib/client-api';
import type { Project } from '@/lib/types';

interface Props {
  workspaceId: string;
  projects: Project[];
  canEdit: boolean;
}

export function ProjectList({ workspaceId, projects, canEdit }: Props) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function createProject(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      await api(`/api/w/${workspaceId}/projects`, { method: 'POST', body: { name, description } });
      setName('');
      setDescription('');
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="panel">
      <h2>Projects</h2>
      {projects.length === 0 ? <p className="muted">No projects yet.</p> : null}
      <ul className="list">
        {projects.map((project) => (
          <ProjectRow key={project.id} workspaceId={workspaceId} project={project} canEdit={canEdit} />
        ))}
      </ul>
      {canEdit ? (
        <form className="stack" onSubmit={createProject} style={{ marginTop: 16 }}>
          <input placeholder="New project name" value={name} onChange={(e) => setName(e.target.value)} required />
          <textarea
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          {error ? <p className="error">{error}</p> : null}
          <div>
            <button type="submit" disabled={pending}>
              {pending ? 'Creating…' : 'Create project'}
            </button>
          </div>
        </form>
      ) : null}
    </section>
  );
}

function ProjectRow({ workspaceId, project, canEdit }: { workspaceId: string; project: Project; canEdit: boolean }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(project.name);
  const [description, setDescription] = useState(project.description);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function save(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      await api(`/api/w/${workspaceId}/projects/${project.id}`, { method: 'PATCH', body: { name, description } });
      setEditing(false);
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  if (editing) {
    return (
      <li>
        <form className="stack" onSubmit={save}>
          <input value={name} onChange={(e) => setName(e.target.value)} required />
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} />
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
      </li>
    );
  }

  return (
    <li className="row" style={{ justifyContent: 'space-between' }}>
      <div>
        <Link href={`/w/${workspaceId}/p/${project.id}`}>{project.name}</Link>
        {project.description ? <div className="muted">{project.description}</div> : null}
      </div>
      {canEdit ? (
        <button type="button" className="secondary" onClick={() => setEditing(true)}>
          Edit
        </button>
      ) : null}
    </li>
  );
}
