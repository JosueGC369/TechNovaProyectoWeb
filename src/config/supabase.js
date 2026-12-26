import { env } from './env.js';

let cliente = null;
let cargando = null;

export function usarSupabaseStorage() {
  return env.usarSupabaseStorage;
}

export async function obtenerSupabase() {
  if (!env.usarSupabaseStorage) return null;
  if (cliente) return cliente;

  if (!cargando) {
    cargando = import('@supabase/supabase-js')
      .then(({ createClient }) => {
        cliente = createClient(env.supabase.url, env.supabase.serviceRoleKey, {
          auth: { persistSession: false, autoRefreshToken: false }
        });
        return cliente;
      })
      .finally(() => {
        cargando = null;
      });
  }

  return cargando;
}
