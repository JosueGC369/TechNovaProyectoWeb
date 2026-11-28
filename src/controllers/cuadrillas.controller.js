import * as Cuadrillas from '../models/cuadrillas.model.js';
import { ok } from '../utils/respuestas.js';

export async function listar(req, res) {
  const filas = await Cuadrillas.listarActivas();
  return ok(res, { cuadrillas: filas.map(Cuadrillas.aDTO) });
}
