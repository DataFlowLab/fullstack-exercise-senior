import type { User } from '@supabase/supabase-js';
import type { ServerClient } from '@/lib/supabase/server';

export async function getCurrentUser(supabase: ServerClient): Promise<User | null> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  return data.user;
}
