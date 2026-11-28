import { env } from '../config/env.js';
import { ErrorHttp } from '../utils/errores.js';

const CODIGOS_BD = new Set([
  'ECONNREFUSED',
  'ENOTFOUND',
  'ER_ACCESS_DENIED_ERROR',
  'ER_BAD_DB_ERROR',
  'ER_NO_SUCH_TABLE',
  'PROTOCOL_CONNECTION_LOST',
  'ETIMEDOUT',
  '28P01',
  '3D000',
  '42P01',
  '53300',
  '57P01'
]);

export function noEncontradoApi(req, res, next) {
  next(
    new ErrorHttp(
      404,
      'ROUTE_NOT_FOUND',
      'La ruta solicitada no existe.'
    )
  );
}

export function manejadorErrores(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error instanceof ErrorHttp) {
    return res.status(error.estado).json({
      ok: false,
      error: {
        codigo: error.codigo,
        mensaje: error.message,
        detalles: error.detalles
      }
    });
  }

  if (error?.type === 'entity.parse.failed') {
    return res.status(400).json({
      ok: false,
      error: {
        codigo: 'INVALID_JSON',
        mensaje: 'El cuerpo de la petición no es JSON válido.',
        detalles: null
      }
    });
  }

  if (error?.name === 'MulterError') {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        ok: false,
        error: {
          codigo: 'FILE_TOO_LARGE',
          mensaje: `La imagen supera los ${env.maxUploadMb} MB.`,
          detalles: null
        }
      });
    }

    if (
      error.code === 'LIMIT_FILE_COUNT' ||
      error.code === 'LIMIT_UNEXPECTED_FILE'
    ) {
      return res.status(400).json({
        ok: false,
        error: {
          codigo: 'TOO_MANY_FILES',
          mensaje: `Puedes adjuntar como máximo ${env.maxFotos} fotos.`,
          detalles: null
        }
      });
    }

    return res.status(400).json({
      ok: false,
      error: {
        codigo: 'UPLOAD_ERROR',
        mensaje: 'No pudimos procesar la imagen. Inténtalo de nuevo.',
        detalles: null
      }
    });
  }

  if (error?.code === 'ER_DUP_ENTRY' || error?.code === '23505') {
    return res.status(409).json({
      ok: false,
      error: {
        codigo: 'DUPLICATE',
        mensaje: 'El registro ya existe.',
        detalles: null
      }
    });
  }

  if (CODIGOS_BD.has(error?.code)) {
    console.error('[base de datos]', error.code, error.message);
    return res.status(503).json({
      ok: false,
      error: {
        codigo: 'DB_UNAVAILABLE',
        mensaje:
          'La base de datos no está disponible. Revisa la conexión y ejecuta npm run db:init.',
        detalles: null
      }
    });
  }

  console.error('[error no controlado]', error);

  return res.status(500).json({
    ok: false,
    error: {
      codigo: 'INTERNAL_ERROR',
      mensaje: 'Ocurrió un error inesperado.',
      detalles: env.produccion ? null : { mensaje: error?.message ?? String(error) }
    }
  });
}
