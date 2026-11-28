import { q, uno } from '../config/db.js';

export function listarActivas() {
  return q(
    `SELECT id, nombre, especialidad, activa
     FROM cuadrillas
     WHERE activa = 1
     ORDER BY nombre ASC`
  );
}

export function buscarActivaPorId(id) {
  return uno(
    `SELECT id, nombre, especialidad, activa
     FROM cuadrillas
     WHERE id = ? AND activa = 1
     LIMIT 1`,
    [id]
  );
}

export function aDTO(fila) {
  if (!fila) return null;
  return {
    id: Number(fila.id),
    nombre: fila.nombre,
    especialidad: fila.especialidad,
    activa: Boolean(fila.activa)
  };
}
