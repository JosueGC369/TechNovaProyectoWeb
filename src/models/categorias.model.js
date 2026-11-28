import { q, uno } from '../config/db.js';

const CAMPOS = 'id, nombre, descripcion, tiempo_max_horas, icono, activa';

export function listarActivas() {
  return q(
    `SELECT id, nombre, descripcion, tiempo_max_horas, icono
     FROM categorias
     WHERE activa = 1
     ORDER BY nombre ASC`
  );
}

export function buscarActivaPorId(id) {
  return uno(
    `SELECT id, nombre, descripcion, tiempo_max_horas, icono
     FROM categorias
     WHERE id = ? AND activa = 1
     LIMIT 1`,
    [id]
  );
}

export function buscarPorId(id) {
  return uno(`SELECT ${CAMPOS} FROM categorias WHERE id = ? LIMIT 1`, [id]);
}

export async function actualizarTiempo(cx, id, tiempoMaxHoras) {
  await cx.query(
    'UPDATE categorias SET tiempo_max_horas = ? WHERE id = ?',
    [tiempoMaxHoras, id]
  );
}

export function aDTO(fila) {
  if (!fila) return null;
  return {
    id: Number(fila.id),
    nombre: fila.nombre,
    descripcion: fila.descripcion,
    tiempo_max_horas: Number(fila.tiempo_max_horas),
    icono: fila.icono
  };
}
