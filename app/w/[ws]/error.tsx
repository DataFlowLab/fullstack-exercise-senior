'use client';

export default function WorkspaceError({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="panel">
      <h2>Something went wrong</h2>
      <p className="muted">We could not load this workspace.</p>
      <button type="button" onClick={reset}>
        Try again
      </button>
    </section>
  );
}
