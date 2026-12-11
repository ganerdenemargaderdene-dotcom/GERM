'use client';
import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';

let client: SupabaseClient | null = null;

/** Хөтөч дээрх Supabase client. Зөвхөн event / useEffect дотор дуудна. */
export function getSupabase(): SupabaseClient {
  if (client) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error('Supabase тохиргоо алга: NEXT_PUBLIC_SUPABASE_URL ба NEXT_PUBLIC_SUPABASE_ANON_KEY-г .env.local эсвэл Vercel-д оруулна уу.');
  }
  client = createBrowserClient(url, key);
  return client;
}
