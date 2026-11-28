import {
  conflictoPermisosSQL,
  ORDEN_ROLES_SQL,
  q,
  uno
} from '../config/db.js';

const CAMPOS = 'rol, modulo, puede_leer, puede_escribir, puede_ejecutar';

export function listar() {
  return q(
    `SELECT ${CAMPOS}
     FROM permisos
     ORDER BY ${ORDEN_ROLES_SQL}, modulo`
  );
}

export function buscar(rol, modulo) {
  return uno(
    `SELECT ${CAMPOS}
     FROM permisos
     WHERE rol = ? AND modulo = ?
     LIMIT 1`,
    [rol, modulo]
  );
}

export async function guardar(cx, permisos) {
  for (const permiso of permisos) {
    await cx.query(
      `INSERT INTO permisos
         (rol, modulo, puede_leer, puede_escribir, puede_ejecutar)
       VALUES (?, ?, ?, ?, ?)
       ${conflictoPermisosSQL()}`,
      [
        permiso.rol,
        permiso.modulo,
        permiso.leer ? 1 : 0,
        permiso.escribir ? 1 : 0,
        permiso.ejecutar ? 1 : 0
      ]
    );
  }
}

export function aDTO(fila) {
  if (!fila) return null;
  return {
    rol: fila.rol,
    modulo: fila.modulo,
    puede_leer: Boolean(fila.puede_leer),
    puede_escribir: Boolean(fila.puede_escribir),
    puede_ejecutar: Boolean(fila.puede_ejecutar)
  };
}
