import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppError } from '../types/auth';

let cachedClient: SupabaseClient | null = null;

/** Returns a singleton Supabase client or throws a typed AppError if env vars are absent. */
export function getSupabaseClient(): SupabaseClient {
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

  cachedClient = createClient(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  });

  return cachedClient;
}
