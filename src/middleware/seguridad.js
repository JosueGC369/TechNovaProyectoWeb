import { env } from '../config/env.js';
import { ErrorHttp } from '../utils/errores.js';

const ORIGENES_PERMITIDOS = new Set(
  [
    env.appUrl,
    `http://localhost:${env.puerto}`,
    `http://127.0.0.1:${env.puerto}`
  ].map((origen) => origen.replace(/\/+$/, ''))
);

export function verificarOrigen(req, res, next) {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    return next();
  }

  if (req.get('sec-fetch-site') === 'cross-site') {
    return next(
      new ErrorHttp(
        403,
        'FORBIDDEN',
        'El origen de la petición no está permitido.'
      )
    );
  }

  const origen = req.get('origin');

  if (!origen) return next();

  const normalizado = origen.replace(/\/+$/, '');

  let mismoHost = false;
  try {
    mismoHost = new URL(normalizado).host === req.get('host');
  } catch {
    mismoHost = false;
  }

  if (ORIGENES_PERMITIDOS.has(normalizado) || mismoHost) {
    return next();
  }

  return next(
    new ErrorHttp(
      403,
      'FORBIDDEN',
      'El origen de la petición no está permitido.'
    )
  );
}
