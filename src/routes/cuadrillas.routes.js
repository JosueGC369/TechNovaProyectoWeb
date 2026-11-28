import { Router } from 'express';
import * as Cuadrillas from '../controllers/cuadrillas.controller.js';
import { requiereRol } from '../middleware/auth.js';
import { requierePermiso } from '../middleware/permisos.js';

const router = Router();

router.get(
  '/',
  requiereRol('supervisor', 'admin'),
  requierePermiso('reportes', 'leer'),
  Cuadrillas.listar
);

export default router;
