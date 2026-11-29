import type { SupabaseClient } from '@supabase/supabase-js';
import { AppError } from '../types/auth';

let cachedClient: SupabaseClient | null = null;

/** Lazy-loads @supabase/supabase-js on demand so offline cold boot stays under 120 KB. */
export async function getSupabaseClient(): Promise<SupabaseClient> {
  if (cachedClient) {
    return cachedClient;
  }

  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

  if (!url || !anonKey) {
    throw new AppError(
      'CONFIG_MISSING',
      'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
    );
  }

  const { createClient } = await import('@supabase/supabase-js');
  cachedClient = createClient(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  });

  return cachedClient;
}
