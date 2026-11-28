import { Router } from 'express';
import auth from './auth.routes.js';
import admin from './admin.routes.js';
import categorias from './categorias.routes.js';
import cuadrillas from './cuadrillas.routes.js';
import notificaciones from './notificaciones.routes.js';
import reportes from './reportes.routes.js';
import publico from './publico.routes.js';
import { q } from '../config/db.js';
import { ok } from '../utils/respuestas.js';

export const routerApi = Router();
routerApi.use('/auth', auth);
routerApi.use('/admin', admin);
routerApi.use('/categorias', categorias);
routerApi.use('/cuadrillas', cuadrillas);
routerApi.use('/notificaciones', notificaciones);
routerApi.use('/reportes', reportes);
routerApi.use('/publico', publico);

export const routerSalud = Router();

routerSalud.get('/', async (req, res) => {
  try {
    await q('SELECT 1');
    return ok(res, { estado: 'ok', db: 'up', version: '1.0.0' });
  } catch (error) {
    return res.status(503).json({
      ok: false,
      error: {
        codigo: 'DB_UNAVAILABLE',
        mensaje: 'La base de datos no responde.',
        detalles: null
      }
    });
  }
});
