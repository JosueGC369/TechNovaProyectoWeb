import { Router } from 'express';
import * as Categorias from '../controllers/categorias.controller.js';
import { requiereRol } from '../middleware/auth.js';
import { requierePermiso } from '../middleware/permisos.js';

const router = Router();

router.get('/', Categorias.listar);
router.put(
  '/:id',
  requiereRol('admin'),
  requierePermiso('categorias', 'escribir'),
  Categorias.actualizar
);

export default router;
