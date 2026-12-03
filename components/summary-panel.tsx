'use client';

import { useState } from 'react';
import { api, errorMessage } from '@/lib/client-api';
import { formatDate } from '@/lib/format';
import type { ProjectSummary } from '@/lib/types';

interface Props {
  workspaceId: string;
  projectId: string;
  summary: ProjectSummary | null;
  canSummarize: boolean;
}

function renderPoints(points: string[]): string {
  return points.map((point) => `<li>${point}</li>`).join('');
}

export function SummaryPanel({ workspaceId, projectId, summary: initial, canSummarize }: Props) {
  const [summary, setSummary] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function summarize() {
    setPending(true);
    setError(null);
    try {
      const res = await api<{ summary: ProjectSummary }>(`/api/w/${workspaceId}/projects/${projectId}/summarize`, {
        method: 'POST',
      });
      setSummary(res.summary);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="panel" data-testid="summary-panel">
      <h2>Summary</h2>
      {summary ? (
        <div className="stack">
          <p style={{ margin: 0 }}>{summary.summary}</p>
          {Array.isArray(summary.key_points) && summary.key_points.length > 0 ? (
            <ul data-testid="summary-key-points" dangerouslySetInnerHTML={{ __html: renderPoints(summary.key_points) }} />
          ) : null}
          <span className="muted">
            {summary.provider} · {formatDate(summary.generated_at)}
          </span>
        </div>
      ) : (
        <p className="muted">No summary yet.</p>
      )}
      {error ? <p className="error">{error}</p> : null}
      {canSummarize ? (
        <button type="button" onClick={summarize} disabled={pending} style={{ marginTop: 12 }}>
          {pending ? 'Summarising…' : summary ? 'Regenerate summary' : 'Summarize project'}
        </button>
      ) : null}
    </section>
  );
}
