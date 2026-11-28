import { createClient } from '@supabase/supabase-js';
import { env } from '../src/config/env.js';

if (!env.supabase.url || !env.supabase.serviceRoleKey) {
  console.error('');
  console.error('Faltan SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY.');
  console.error('Defínelas en .env o en el entorno antes de ejecutar este script.');
  console.error('');
  process.exit(1);
}

const cliente = createClient(env.supabase.url, env.supabase.serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false }
});

const { data: buckets, error: errorLista } = await cliente.storage.listBuckets();

if (errorLista) {
  console.error(`No se pudieron listar los buckets: ${errorLista.message}`);
  process.exit(1);
}

const existe = (buckets ?? []).some((bucket) => bucket.name === env.supabase.bucket);

if (existe) {
  console.log(`El bucket "${env.supabase.bucket}" ya existe.`);
} else {
  const { error } = await cliente.storage.createBucket(env.supabase.bucket, {
    public: true,
    fileSizeLimit: env.maxUploadMb * 1024 * 1024,
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp']
  });

  if (error) {
    console.error(`No se pudo crear el bucket: ${error.message}`);
    process.exit(1);
  }

  console.log(`Bucket "${env.supabase.bucket}" creado y marcado como público.`);
}
