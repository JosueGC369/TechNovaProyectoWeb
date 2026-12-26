import { randomUUID } from 'node:crypto';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';
import { usarSupabaseStorage, obtenerSupabase } from '../config/supabase.js';

const EXTENSIONES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp'
};

export function esMimePermitido(mimetype) {
  return Boolean(EXTENSIONES[mimetype]);
}

export function firmaValida(archivo) {
  const buffer = archivo?.buffer;
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return false;

  if (archivo.mimetype === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }

  if (archivo.mimetype === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }

  if (archivo.mimetype === 'image/webp') {
    return (
      buffer.toString('ascii', 0, 4) === 'RIFF' &&
      buffer.toString('ascii', 8, 12) === 'WEBP'
    );
  }

  return false;
}

function esRutaStorage(ruta) {
  return (
    typeof ruta === 'string' &&
    !path.isAbsolute(ruta) &&
    !ruta.startsWith('http') &&
    ruta.startsWith('reportes/')
  );
}

export async function guardarArchivo(idReporte, archivo) {
  const extension = EXTENSIONES[archivo.mimetype];
  if (!extension) throw new Error('Tipo de archivo no permitido.');

  const nombre = `${randomUUID()}.${extension}`;
  const rutaStorage = `reportes/${idReporte}/${nombre}`;

  if (usarSupabaseStorage()) {
    const supabase = await obtenerSupabase();
    const { error } = await supabase.storage
      .from(env.supabase.bucket)
      .upload(rutaStorage, archivo.buffer, {
        contentType: archivo.mimetype,
        upsert: false
      });

    if (error) {
      throw new Error(`No se pudo subir la evidencia: ${error.message}`);
    }

    const { data } = supabase.storage
      .from(env.supabase.bucket)
      .getPublicUrl(rutaStorage);

    return {
      ruta: rutaStorage,
      url: data.publicUrl
    };
  }

  const carpeta = path.join(env.uploadDir, 'reportes', String(idReporte));
  await mkdir(carpeta, { recursive: true });

  const rutaLocal = path.join(carpeta, nombre);
  await writeFile(rutaLocal, archivo.buffer, { flag: 'wx' });

  return {
    ruta: rutaLocal,
    url: `/uploads/reportes/${idReporte}/${nombre}`
  };
}

export function rutaDeUrl(url) {
  if (typeof url !== 'string') return null;

  if (usarSupabaseStorage()) {
    const marca = `/storage/v1/object/public/${env.supabase.bucket}/`;
    const indice = url.indexOf(marca);
    return indice >= 0 ? decodeURIComponent(url.slice(indice + marca.length)) : null;
  }

  if (!url.startsWith('/uploads/')) return null;

  const raiz = path.resolve(env.uploadDir);
  const ruta = path.resolve(raiz, url.slice('/uploads/'.length));

  if (ruta !== raiz && !ruta.startsWith(`${raiz}${path.sep}`)) return null;
  return ruta;
}

export async function eliminarArchivos(rutas = []) {
  if (usarSupabaseStorage()) {
    const supabase = await obtenerSupabase();
    const objetos = rutas
      .map((ruta) => (esRutaStorage(ruta) ? ruta : rutaDeUrl(ruta)))
      .filter(Boolean);

    if (objetos.length > 0) {
      await supabase.storage.from(env.supabase.bucket).remove(objetos);
    }
    return;
  }

  await Promise.all(
    rutas.map((ruta) => rm(ruta, { force: true }).catch(() => {}))
  );
}

export async function eliminarCarpetaReporte(idReporte) {
  const prefijo = `reportes/${idReporte}`;

  if (usarSupabaseStorage()) {
    const supabase = await obtenerSupabase();
    const { data } = await supabase.storage
      .from(env.supabase.bucket)
      .list(prefijo, { limit: 100 });

    const objetos = (data ?? []).map((archivo) => `${prefijo}/${archivo.name}`);
    if (objetos.length > 0) {
      await supabase.storage.from(env.supabase.bucket).remove(objetos);
    }
    return;
  }

  const carpeta = path.join(env.uploadDir, 'reportes', String(idReporte));
  await rm(carpeta, { recursive: true, force: true }).catch(() => {});
}
