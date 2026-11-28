import { q, uno } from '../config/db.js';

const CAMPOS = `
  id, nombre, correo, contrasena_hash, rol, estado,
  correo_verificado, fecha_creacion
`;

export function buscarPorCorreo(correo) {
  return uno(`SELECT ${CAMPOS} FROM usuarios WHERE correo = ? LIMIT 1`, [correo]);
}

export function buscarPorId(id) {
  return uno(`SELECT ${CAMPOS} FROM usuarios WHERE id = ? LIMIT 1`, [id]);
}

export function crear({ nombre, correo, hash, estado, verificado }) {
  return q(
    `INSERT INTO usuarios
       (nombre, correo, contrasena_hash, rol, estado, correo_verificado)
     VALUES (?, ?, ?, 'ciudadano', ?, ?)`,
    [nombre, correo, hash, estado, verificado ? 1 : 0]
  );
}

export async function crearSupervisor(cx, { nombre, correo, hash }) {
  const [resultado] = await cx.query(
    `INSERT INTO usuarios
       (nombre, correo, contrasena_hash, rol, estado, correo_verificado)
     VALUES (?, ?, ?, 'supervisor', 'activo', 1)`,
    [nombre, correo, hash]
  );
  return resultado;
}
export function actualizarPassword(id, hash) {
  return q('UPDATE usuarios SET contrasena_hash = ? WHERE id = ?', [hash, id]);
}

export function marcarCorreoVerificado(id) {
  return q(
    `UPDATE usuarios
     SET correo_verificado = 1,
         estado = CASE WHEN estado = 'pendiente' THEN 'activo' ELSE estado END
     WHERE id = ?`,
    [id]
  );
}

function aISO(valor) {
  return valor instanceof Date ? valor.toISOString() : valor;
}

export function aDTO(fila) {
  if (!fila) return null;
  return {
    id: fila.id,
    nombre: fila.nombre,
    correo: fila.correo,
    rol: fila.rol,
    estado: fila.estado,
    correo_verificado: Boolean(fila.correo_verificado),
    fecha_creacion: aISO(fila.fecha_creacion)
  };
}
