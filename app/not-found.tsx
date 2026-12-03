import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="panel">
      <h2>Not found</h2>
      <p className="muted">This page does not exist, or you do not have access to it.</p>
      <Link href="/">Back to your workspaces</Link>
    </section>
  );
}
