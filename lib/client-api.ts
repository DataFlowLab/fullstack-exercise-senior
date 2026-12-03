export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(code);
  }
}

export async function api<T = unknown>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const res = await fetch(path, {
    method: init.method ?? 'GET',
    headers: init.body === undefined ? undefined : { 'content-type': 'application/json' },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });

  if (res.status === 204) return undefined as T;
  const payload = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) throw new ApiError(res.status, payload.error ?? 'request_failed');
  return payload as T;
}

const MESSAGES: Record<string, string> = {
  not_found: 'That item no longer exists or you do not have access to it.',
  forbidden: 'You do not have permission to do that.',
  invalid_request: 'Please check the form and try again.',
  summary_failed: 'The summary could not be generated. Try again in a moment.',
  unknown_user: 'There is no account with that email address.',
  cannot_remove_self: 'You cannot remove yourself.',
  invalid_credentials: 'Email or password is incorrect.',
};

export function errorMessage(err: unknown): string {
  if (err instanceof ApiError) return MESSAGES[err.code] ?? `Something went wrong (${err.status}).`;
  return 'Network error. Check your connection and try again.';
}
