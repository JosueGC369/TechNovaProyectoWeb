import { q, uno } from '../config/db.js';

function aISO(valor) {
  return valor instanceof Date ? valor.toISOString() : (valor ?? null);
}

export function listar(idUsuario, { leidas = null } = {}) {
  const condiciones = ['id_usuario = ?'];
  const parametros = [idUsuario];

  if (leidas !== null) {
    condiciones.push('leida = ?');
    parametros.push(leidas ? 1 : 0);
  }

  return q(
    `SELECT id, id_reporte, mensaje, leida, fecha
     FROM notificaciones
     WHERE ${condiciones.join(' AND ')}
     ORDER BY fecha DESC, id DESC
     LIMIT 100`,
    parametros
  );
}

export async function contarNoLeidas(idUsuario) {
  const fila = await uno(
    `SELECT COUNT(*) AS total
     FROM notificaciones
     WHERE id_usuario = ? AND leida = 0`,
    [idUsuario]
  );
  return Number(fila?.total ?? 0);
}

export async function crear(cx, { idUsuario, idReporte = null, mensaje }) {
  const [resultado] = await cx.query(
    `INSERT INTO notificaciones (id_usuario, id_reporte, mensaje)
     VALUES (?, ?, ?)`,
    [idUsuario, idReporte, String(mensaje).slice(0, 500)]
  );
  return resultado.insertId;
}

export async function marcarLeida(cx, { id, idUsuario }) {
  const [resultado] = await cx.query(
    `UPDATE notificaciones
     SET leida = 1
     WHERE id = ? AND id_usuario = ?`,
    [id, idUsuario]
  );
  return resultado.affectedRows;
}

export async function marcarTodas(cx, idUsuario) {
  const [resultado] = await cx.query(
    `UPDATE notificaciones
     SET leida = 1
     WHERE id_usuario = ? AND leida = 0`,
    [idUsuario]
  );
  return resultado.affectedRows;
}

export function aDTO(fila) {
  return {
    id: Number(fila.id),
    id_reporte: fila.id_reporte === null ? null : Number(fila.id_reporte),
    mensaje: fila.mensaje,
    leida: Boolean(fila.leida),
    fecha: aISO(fila.fecha)
  };
}
