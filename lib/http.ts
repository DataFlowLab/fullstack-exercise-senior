import { NextResponse } from 'next/server';
import type { ZodError } from 'zod';

export function json<T>(body: T, status = 200) {
  return NextResponse.json(body, { status });
}

export const notFound = () => json({ error: 'not_found' }, 404);
export const unauthorized = () => json({ error: 'unauthorized' }, 401);
export const forbidden = () => json({ error: 'forbidden' }, 403);
export const serverError = (code = 'internal_error') => json({ error: code }, 500);

export function badRequest(error?: ZodError) {
  return json(
    {
      error: 'invalid_request',
      issues: error?.issues.map((i) => ({ path: i.path.join('.'), message: i.message })) ?? [],
    },
    400,
  );
}

export async function readJson(req: Request): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    return undefined;
  }
}
