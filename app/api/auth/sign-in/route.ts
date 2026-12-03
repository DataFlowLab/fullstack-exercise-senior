import { badRequest, json, readJson } from '@/lib/http';
import { createClient } from '@/lib/supabase/server';
import { signInSchema } from '@/lib/validation';

export async function POST(req: Request) {
  const parsed = signInSchema.safeParse(await readJson(req));
  if (!parsed.success) return badRequest(parsed.error);

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error || !data.user) {
    return json({ error: 'invalid_credentials' }, 401);
  }

  return json({ user: { id: data.user.id, email: data.user.email } });
}
