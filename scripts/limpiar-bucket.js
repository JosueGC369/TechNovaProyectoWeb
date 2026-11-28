import { createClient } from '@supabase/supabase-js';

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const bucket = process.env.SUPABASE_BUCKET ?? 'evidencias';

if (!url || !key) {
  console.error('Faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY.');
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false }
});

const { data: carpetas, error } = await supabase.storage
  .from(bucket)
  .list('reportes', { limit: 1000 });

if (error) {
  console.error(`No se pudo listar el bucket: ${error.message}`);
  process.exit(1);
}

let eliminados = 0;

for (const carpeta of carpetas ?? []) {
  const prefijo = `reportes/${carpeta.name}`;
  const { data: archivos } = await supabase.storage
    .from(bucket)
    .list(prefijo, { limit: 1000 });

  const rutas = (archivos ?? [])
    .filter((archivo) => archivo.id)
    .map((archivo) => `${prefijo}/${archivo.name}`);

  if (rutas.length === 0) continue;

  const { error: errorBorrado } = await supabase.storage
    .from(bucket)
    .remove(rutas);

  if (errorBorrado) {
    console.error(`No se pudieron borrar ${rutas.length} archivos: ${errorBorrado.message}`);
    continue;
  }

  eliminados += rutas.length;
}

console.log(`Bucket "${bucket}" limpio. Archivos eliminados: ${eliminados}.`);
