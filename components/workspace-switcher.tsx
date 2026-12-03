'use client';

import { useRouter } from 'next/navigation';
import type { Workspace } from '@/lib/types';

export function WorkspaceSwitcher({ current, workspaces }: { current: string; workspaces: Workspace[] }) {
  const router = useRouter();
  if (workspaces.length < 2) return null;

  return (
    <label className="row" style={{ width: 'auto' }}>
      <span className="muted">Workspace</span>
      <select value={current} onChange={(e) => router.push(`/w/${e.target.value}`)} style={{ width: 'auto' }}>
        {workspaces.map((w) => (
          <option key={w.id} value={w.id}>
            {w.name}
          </option>
        ))}
      </select>
    </label>
  );
}
