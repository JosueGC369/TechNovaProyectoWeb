import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';

export const supabase = env.usarSupabaseStorage
  ? createClient(env.supabase.url, env.supabase.serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false }
    })
  : null;
