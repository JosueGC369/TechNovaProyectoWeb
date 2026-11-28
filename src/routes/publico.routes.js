import { Router } from 'express';
import * as Publico from '../controllers/publico.controller.js';

const router = Router();

router.get('/reportes/:token', Publico.seguimiento);
router.get('/mapa-calor', Publico.mapaCalor);
router.get('/estadisticas', Publico.estadisticas);

export default router;
