import { Router } from 'express';
import * as Admin from '../controllers/admin.controller.js';
import { requiereRol } from '../middleware/auth.js';
import { requierePermiso } from '../middleware/permisos.js';

const router = Router();

router.post('/supervisores', requiereRol('admin'), Admin.crearSupervisor);

router.get(
  '/metricas',
  requiereRol('supervisor', 'admin'),
  requierePermiso('metricas', 'leer'),
  Admin.metricas
);
router.get(
  '/encuestas/metricas',
  requiereRol('admin'),
  requierePermiso('metricas', 'leer'),
  Admin.encuestasMetricas
);

router.get(
  '/permisos',
  requiereRol('admin'),
  requierePermiso('permisos', 'leer'),
  Admin.obtenerPermisos
);
router.put(
  '/permisos',
  requiereRol('admin'),
  requierePermiso('permisos', 'escribir'),
  Admin.actualizarPermisos
);

export default router;
