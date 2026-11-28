import { Router } from 'express';
import * as Publico from '../controllers/publico.controller.js';
import * as Reportes from '../controllers/reportes.controller.js';
import { requiereSesion, requiereRol } from '../middleware/auth.js';
import { requierePermiso } from '../middleware/permisos.js';
import { subirFotos } from '../middleware/upload.js';
import { limiteReportes } from '../middleware/limites.js';

const router = Router();

router.post(
  '/',
  requiereRol('ciudadano'),
  requierePermiso('reportes', 'escribir'),
  limiteReportes,
  subirFotos,
  Reportes.crear
);

router.get(
  '/',
  requiereRol('supervisor', 'admin'),
  requierePermiso('reportes', 'leer'),
  Reportes.listarStaff
);

router.get('/cercanos', Publico.cercanos);

router.get(
  '/mios',
  requiereRol('ciudadano'),
  requierePermiso('reportes', 'leer'),
  Reportes.mios
);
router.get(
  '/mios/estadisticas',
  requiereRol('ciudadano'),
  requierePermiso('reportes', 'leer'),
  Reportes.estadisticas
);

router.get(
  '/:id',
  requiereSesion,
  requierePermiso('reportes', 'leer'),
  Reportes.detalle
);
router.get(
  '/:id/historial',
  requiereSesion,
  requierePermiso('reportes', 'leer'),
  Reportes.historial
);
router.get(
  '/:id/enlace',
  requiereSesion,
  requierePermiso('reportes', 'leer'),
  Reportes.enlace
);

router.post(
  '/:id/confirmar',
  requiereRol('ciudadano'),
  requierePermiso('reportes', 'ejecutar'),
  limiteReportes,
  Reportes.confirmar
);
router.post(
  '/:id/encuesta',
  requiereRol('ciudadano'),
  requierePermiso('reportes', 'ejecutar'),
  Reportes.responderEncuesta
);
router.post(
  '/:id/cancelar',
  requiereSesion,
  requierePermiso('reportes', 'escribir'),
  Reportes.cancelar
);

router.patch(
  '/:id/estatus',
  requiereRol('supervisor', 'admin'),
  requierePermiso('reportes', 'escribir'),
  Reportes.cambiarEstatus
);
router.patch(
  '/:id/asignar',
  requiereRol('supervisor', 'admin'),
  requierePermiso('reportes', 'escribir'),
  Reportes.asignar
);
router.patch(
  '/:id/categoria',
  requiereRol('supervisor', 'admin'),
  requierePermiso('reportes', 'escribir'),
  Reportes.reclasificar
);
router.patch(
  '/:id/prioridad',
  requiereRol('supervisor', 'admin'),
  requierePermiso('reportes', 'escribir'),
  Reportes.ajustarPrioridad
);

router.post(
  '/:id/evidencias',
  requiereSesion,
  requierePermiso('reportes', 'escribir'),
  limiteReportes,
  subirFotos,
  Reportes.subirEvidencia
);

export default router;
