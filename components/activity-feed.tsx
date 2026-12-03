import { displayName, formatDate } from '@/lib/format';

interface Item {
  id: number;
  action: string;
  created_at: string;
  actor: { display_name: string | null; email: string } | null;
}

const LABELS: Record<string, string> = {
  'project.created': 'created a project',
  'project.updated': 'updated a project',
  'note.created': 'added a note',
  'note.updated': 'edited a note',
  'member.invited': 'invited a member',
};

export function ActivityFeed({ items }: { items: Item[] }) {
  return (
    <section className="panel">
      <h2>Recent activity</h2>
      {items.length === 0 ? <p className="muted">Nothing yet.</p> : null}
      <ul className="list">
        {items.map((item) => (
          <li key={item.id} className="muted">
            {item.actor ? displayName(item.actor) : 'System'} {LABELS[item.action] ?? item.action} ·{' '}
            {formatDate(item.created_at)}
          </li>
        ))}
      </ul>
    </section>
  );
}
