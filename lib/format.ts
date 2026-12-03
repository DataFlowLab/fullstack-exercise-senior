export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function displayName(person: { display_name: string | null; email: string } | null | undefined): string {
  if (!person) return 'Unknown';
  return person.display_name || person.email;
}
