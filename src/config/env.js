import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const raiz = process.env.VERCEL
  ? process.cwd()
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

dotenv.config({ path: path.join(raiz, '.env'), quiet: true });

function entero(nombre, defecto) {
  const valor = Number.parseInt(process.env[nombre] ?? '', 10);
  return Number.isFinite(valor) ? valor : defecto;
}

function booleano(nombre, defecto) {
  const valor = String(process.env[nombre] ?? '').toLowerCase();
  if (['1', 'true', 'si', 'sí', 'yes'].includes(valor)) return true;
  if (['0', 'false', 'no'].includes(valor)) return false;
  return defecto;
}

const nodeEnv = process.env.NODE_ENV ?? 'development';
const produccion = nodeEnv === 'production';
const puerto = entero('PORT', 3000);
const nombreBase = process.env.DB_NAME ?? 'reportamx_db';
const urlVercel =
  process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL ?? '';

if (!/^[A-Za-z0-9_]+$/.test(nombreBase)) {
  throw new Error('DB_NAME solo puede contener letras, números y guiones bajos.');
}

const secretoSesion = process.env.SESSION_SECRET ?? '';

if (produccion && (!secretoSesion || secretoSesion.includes('cambia-esto'))) {
  throw new Error('SESSION_SECRET es obligatorio y debe ser propio en producción.');
}

export const env = Object.freeze({
  raiz,
  nodeEnv,
  produccion,
  puerto,
  appUrl: (
    process.env.APP_URL ??
    (urlVercel ? `https://${urlVercel}` : `http://localhost:${puerto}`)
  ).replace(/\/+$/, ''),
  db: Object.freeze({
    host: process.env.DB_HOST ?? 'localhost',
    port: entero('DB_PORT', 3306),
    user: process.env.DB_USER ?? 'root',
    password: process.env.DB_PASSWORD ?? '',
    name: nombreBase
  }),
  sesion: Object.freeze({
    secreto: secretoSesion || 'desarrollo-solo-cambiar-antes-de-publicar',
    nombre: process.env.SESSION_NAME ?? 'technova.sid',
    maxAgeMs: entero('SESSION_MAX_AGE_HORAS', 8) * 60 * 60 * 1000
  }),
  autoVerificarCorreo: booleano('AUTO_VERIFY_EMAIL', !produccion),
  uploadDir: path.resolve(raiz, process.env.UPLOAD_DIR ?? 'uploads'),
  maxUploadMb: Math.min(Math.max(entero('MAX_UPLOAD_MB', 5), 1), 20),
  maxFotos: Math.min(Math.max(entero('MAX_FOTOS', 3), 1), 3),
  maxReportesDia: Math.min(Math.max(entero('MAX_REPORTES_DIA', 5), 1), 50),
  radioDuplicadoM: Math.min(Math.max(entero('RADIO_DUPLICADO_M', 30), 10), 500),
  supabase: Object.freeze({
    url: (process.env.SUPABASE_URL ?? '').replace(/\/+$/, ''),
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? '',
    bucket: process.env.SUPABASE_BUCKET ?? 'evidencias'
  }),
  usarSupabaseStorage: Boolean(
    process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
  )
});
