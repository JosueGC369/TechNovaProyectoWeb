import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

const COMUN = {
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: () => env.nodeEnv === 'test',
  handler: (req, res) =>
    res.status(429).json({
      ok: false,
      error: {
        codigo: 'TOO_MANY_REQUESTS',
        mensaje:
          'Demasiados intentos. Espera unos minutos antes de volver a intentar.',
        detalles: null
      }
    })
};

export const limiteLogin = rateLimit({
  ...COMUN,
  windowMs: 15 * 60 * 1000,
  limit: 8,
  skipSuccessfulRequests: true
});

export const limiteRegistro = rateLimit({
  ...COMUN,
  windowMs: 60 * 60 * 1000,
  limit: 10
});

export const limiteReenvioVerificacion = rateLimit({
  ...COMUN,
  windowMs: 60 * 60 * 1000,
  limit: 5
});

export const limiteVerificacion = rateLimit({
  ...COMUN,
  windowMs: 15 * 60 * 1000,
  limit: 20
});

export const limiteReportes = rateLimit({
  ...COMUN,
  windowMs: 60 * 60 * 1000,
  limit: 30
});

export const limitePassword = rateLimit({
  ...COMUN,
  windowMs: 60 * 60 * 1000,
  limit: 10
});
