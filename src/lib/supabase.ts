import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;
const forceDemo = import.meta.env.VITE_FORCE_DEMO === 'true';

/** Never import service_role into the browser. */
export const isDemoMode = forceDemo || !url || !key;

export const supabase: SupabaseClient | null = isDemoMode
  ? null
  : createClient(url!, key!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
