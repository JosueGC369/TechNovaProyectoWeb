import { horasEntre, q, textoContiene, uno } from '../config/db.js';

const CAMPOS_USUARIO = `
  id, nombre, correo, rol, estado, correo_verificado, fecha_creacion
`;

function condicionesUsuarios({ q: texto, rol, estado }) {
  const condiciones = [];
  const parametros = [];

  if (texto) {
    condiciones.push(
      `(${textoContiene('nombre')} OR ${textoContiene('correo')})`
    );
    parametros.push(`%${texto}%`, `%${texto}%`);
  }

  if (rol) {
    condiciones.push('rol = ?');
    parametros.push(rol);
  }

  if (estado) {
    condiciones.push('estado = ?');
    parametros.push(estado);
  }

  return {
    where: condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '',
    parametros
  };
}

export async function listarUsuarios({ limit, offset, ...filtros }) {
  const { where, parametros } = condicionesUsuarios(filtros);

  const filas = await q(
    `SELECT ${CAMPOS_USUARIO}
     FROM usuarios
     ${where}
     ORDER BY fecha_creacion DESC, id DESC
     LIMIT ? OFFSET ?`,
    [...parametros, limit, offset]
  );

  const totalFila = await uno(
    `SELECT COUNT(*) AS total FROM usuarios ${where}`,
    parametros
  );

  return { filas, total: Number(totalFila?.total ?? 0) };
}

export async function buscarParaAdmin(cx, id) {
  const [filas] = await cx.query(
    `SELECT ${CAMPOS_USUARIO}
     FROM usuarios
     WHERE id = ?
     FOR UPDATE`,
    [id]
  );
  return filas[0] ?? null;
}

export async function actualizarRol(cx, id, rol) {
  await cx.query('UPDATE usuarios SET rol = ? WHERE id = ?', [rol, id]);
}

export async function actualizarEstado(cx, id, estado) {
  await cx.query('UPDATE usuarios SET estado = ? WHERE id = ?', [estado, id]);
}

export async function contarAdminsActivos(excluirId = 0) {
  const fila = await uno(
    `SELECT COUNT(*) AS total
     FROM usuarios
     WHERE rol = 'admin' AND estado = 'activo' AND id <> ?`,
    [excluirId]
  );
  return Number(fila?.total ?? 0);
}

export async function metricas() {
  const [estatus, categorias, colonias, cierre, vencidos, total] =
    await Promise.all([
      q(
        `SELECT estatus, COUNT(*) AS total
         FROM reportes
         GROUP BY estatus`
      ),
      q(
        `SELECT c.nombre AS categoria, COUNT(*) AS total
         FROM reportes r
         JOIN categorias c ON c.id = r.id_categoria
         GROUP BY c.id, c.nombre
         ORDER BY total DESC, c.nombre ASC`
      ),
      q(
        `SELECT COALESCE(NULLIF(colonia, ''), 'Sin colonia') AS colonia,
                COUNT(*) AS total
         FROM reportes
         GROUP BY COALESCE(NULLIF(colonia, ''), 'Sin colonia')
         ORDER BY total DESC, colonia ASC
         LIMIT 12`
      ),
      uno(
        `SELECT ROUND(
                  AVG(${horasEntre('fecha_creacion', 'fecha_cierre')}),
                  1
                ) AS promedio
         FROM reportes
         WHERE estatus = 'resuelto' AND fecha_cierre IS NOT NULL`
      ),
      uno(
        `SELECT COUNT(*) AS total
         FROM reportes
         WHERE fecha_limite < NOW()
           AND estatus NOT IN ('resuelto', 'cancelado')`
      ),
      uno('SELECT COUNT(*) AS total FROM reportes')
    ]);

  const porEstatus = {
    abierto: 0,
    en_proceso: 0,
    resuelto: 0,
    cancelado: 0
  };

  for (const fila of estatus) {
    porEstatus[fila.estatus] = Number(fila.total);
  }

  return {
    total: Number(total?.total ?? 0),
    por_estatus: porEstatus,
    por_categoria: categorias.map((fila) => ({
      categoria: fila.categoria,
      total: Number(fila.total)
    })),
    por_colonia: colonias.map((fila) => ({
      colonia: fila.colonia,
      total: Number(fila.total)
    })),
    tiempo_promedio_cierre_horas: Number(cierre?.promedio ?? 0),
    vencidos: Number(vencidos?.total ?? 0)
  };
}

export async function encuestasMetricas() {
  const [totalFila, promedioFila, distribucion] = await Promise.all([
    uno('SELECT COUNT(*) AS total FROM encuestas'),
    uno('SELECT ROUND(AVG(calificacion), 1) AS promedio FROM encuestas'),
    q(
      `SELECT calificacion, COUNT(*) AS total
       FROM encuestas
       GROUP BY calificacion
       ORDER BY calificacion DESC`
    )
  ]);

  const mapa = new Map(
    distribucion.map((fila) => [Number(fila.calificacion), Number(fila.total)])
  );

  return {
    total: Number(totalFila?.total ?? 0),
    promedio: Number(promedioFila?.promedio ?? 0),
    distribucion: [5, 4, 3, 2, 1].map((calificacion) => ({
      calificacion,
      total: mapa.get(calificacion) ?? 0
    }))
  };
}

export async function registrarAuditoria(
  cx,
  { idAdmin, accion, entidad, idEntidad = null, detalle = null }
) {
  await cx.query(
    `INSERT INTO auditoria_admin
       (id_admin, accion, entidad, id_entidad, detalle)
     VALUES (?, ?, ?, ?, ?)`,
    [
      idAdmin,
      accion,
      entidad,
      idEntidad === null ? null : String(idEntidad),
      detalle
    ]
  );
}
