import { Router } from 'express';
import * as Notificaciones from '../controllers/notificaciones.controller.js';
import { requiereSesion } from '../middleware/auth.js';
import { requierePermiso } from '../middleware/permisos.js';

const router = Router();

router.get(
  '/',
  requiereSesion,
  requierePermiso('notificaciones', 'leer'),
  Notificaciones.listar
);
router.patch(
  '/leidas',
  requiereSesion,
  requierePermiso('notificaciones', 'escribir'),
  Notificaciones.marcarTodas
);
router.patch(
  '/:id/leida',
  requiereSesion,
  requierePermiso('notificaciones', 'escribir'),
  Notificaciones.marcarLeida
);

export default router;
