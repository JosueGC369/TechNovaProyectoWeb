import { Router } from 'express';
import * as auth from '../controllers/auth.controller.js';
import { requiereSesion } from '../middleware/auth.js';
import { env } from '../config/env.js';
import { ok } from '../utils/respuestas.js';
import {
  limiteLogin,
  limiteRegistro,
  limiteReenvioVerificacion,
  limiteVerificacion,
  limitePassword
} from '../middleware/limites.js';

const router = Router();

router.get('/demo', (req, res) =>
  ok(res, {
    usuarios: env.produccion
      ? []
      : [
          {
            rol: 'Ciudadano',
            correo: 'ciudadano@technova.mx',
            password: 'Demo#2026'
          },
          {
            rol: 'Supervisor',
            correo: 'supervisor@technova.mx',
            password: 'Demo#2026'
          },
          {
            rol: 'Admin',
            correo: 'admin@technova.mx',
            password: 'Demo#2026'
          }
        ]
  })
);

router.post('/registro', limiteRegistro, auth.registro);
router.post('/login', limiteLogin, auth.login);
router.post('/logout', requiereSesion, auth.logout);
router.get('/me', requiereSesion, auth.me);
router.post(
  '/cambiar-password',
  requiereSesion,
  limitePassword,
  auth.cambiarPassword
);
router.post('/verificar-correo', limiteVerificacion, auth.verificarCorreo);
router.post(
  '/reenviar-verificacion',
  limiteReenvioVerificacion,
  auth.reenviarVerificacion
);

export default router;
