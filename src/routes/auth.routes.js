import { Router } from 'express';
import * as auth from '../controllers/auth.controller.js';
import { requiereSesion } from '../middleware/auth.js';
import {
  limiteLogin,
  limiteRegistro,
  limiteReenvioVerificacion,
  limiteVerificacion,
  limitePassword
} from '../middleware/limites.js';

const router = Router();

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
