import { horasEntre, q, textoContiene, uno } from '../config/db.js';

const PRIORIDAD_AUTO_SQL = `
  (
    CASE r.nivel_riesgo
      WHEN 'alto' THEN 25
      WHEN 'medio' THEN 10
      ELSE 0
    END
    + LEAST(${horasEntre('r.fecha_creacion', 'NOW()')}, 48)
    + LEAST(
        (SELECT COUNT(*) FROM confirmaciones c WHERE c.id_reporte = r.id) * 2,
        20
      )
    + CASE
        WHEN r.fecha_limite < NOW()
          AND r.estatus NOT IN ('resuelto', 'cancelado')
        THEN 30
        ELSE 0
      END
  )
`;

const PRIORIDAD_SQL = `
  COALESCE(NULLIF(r.prioridad, 0), ${PRIORIDAD_AUTO_SQL})
`;

const CAMPOS_RESUMEN = `
  r.id,
  r.folio,
  r.titulo,
  r.descripcion,
  r.colonia,
  r.nivel_riesgo,
  r.estatus,
  r.id_categoria,
  r.id_cuadrilla,
  r.fecha_creacion,
  r.fecha_limite,
  r.fecha_cierre,
  c.nombre AS categoria,
  cu.nombre AS cuadrilla,
  ${PRIORIDAD_SQL} AS prioridad,
  EXISTS (SELECT 1 FROM encuestas e WHERE e.id_reporte = r.id) AS tiene_encuesta
`;

function aISO(valor) {
  return valor instanceof Date ? valor.toISOString() : (valor ?? null);
}

function aNumero(valor) {
  return valor === null || valor === undefined ? null : Number(valor);
}

function filtrosMios(idCiudadano, { estatus, q: texto }) {
  const condiciones = ['r.id_ciudadano = ?'];
  const parametros = [idCiudadano];

  if (estatus) {
    condiciones.push('r.estatus = ?');
    parametros.push(estatus);
  }

  if (texto) {
    condiciones.push(
      `(${textoContiene('r.folio')} OR ${textoContiene('r.titulo')})`
    );
    parametros.push(`%${texto}%`, `%${texto}%`);
  }

  return { where: condiciones.join(' AND '), parametros };
}

export async function listarMios(idCiudadano, { limit, offset, estatus, q: texto }) {
  const { where, parametros } = filtrosMios(idCiudadano, { estatus, q: texto });

  const filas = await q(
    `SELECT ${CAMPOS_RESUMEN}
     FROM reportes r
     JOIN categorias c ON c.id = r.id_categoria
     LEFT JOIN cuadrillas cu ON cu.id = r.id_cuadrilla
     WHERE ${where}
     ORDER BY r.fecha_creacion DESC, r.id DESC
     LIMIT ? OFFSET ?`,
    [...parametros, limit, offset]
  );

  const totalFila = await uno(
    `SELECT COUNT(*) AS total
     FROM reportes r
     WHERE ${where}`,
    parametros
  );

  return { filas, total: Number(totalFila?.total ?? 0) };
}

function filtrosStaff({ estatus, nivelRiesgo, idCategoria, colonia, q: texto }) {
  const condiciones = [];
  const parametros = [];

  if (estatus) {
    condiciones.push('r.estatus = ?');
    parametros.push(estatus);
  }

  if (nivelRiesgo) {
    condiciones.push('r.nivel_riesgo = ?');
    parametros.push(nivelRiesgo);
  }

  if (idCategoria) {
    condiciones.push('r.id_categoria = ?');
    parametros.push(idCategoria);
  }

  if (colonia) {
    condiciones.push(textoContiene('r.colonia'));
    parametros.push(`%${colonia}%`);
  }

  if (texto) {
    condiciones.push(
      `(${textoContiene('r.folio')} OR ${textoContiene('r.titulo')} OR ${textoContiene('r.colonia')})`
    );
    parametros.push(`%${texto}%`, `%${texto}%`, `%${texto}%`);
  }

  return {
    where: condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '',
    parametros
  };
}

export async function listarStaff({ limit, offset, filtros, orden }) {
  const { where, parametros } = filtrosStaff(filtros);
  const ordenSql =
    orden === 'fecha'
      ? 'r.fecha_creacion DESC, r.id DESC'
      : 'prioridad DESC, r.fecha_creacion DESC, r.id DESC';

  const filas = await q(
    `SELECT ${CAMPOS_RESUMEN}
     FROM reportes r
     JOIN categorias c ON c.id = r.id_categoria
     LEFT JOIN cuadrillas cu ON cu.id = r.id_cuadrilla
     ${where}
     ORDER BY ${ordenSql}
     LIMIT ? OFFSET ?`,
    [...parametros, limit, offset]
  );

  const totalFila = await uno(
    `SELECT COUNT(*) AS total
     FROM reportes r
     ${where}`,
    parametros
  );

  return { filas, total: Number(totalFila?.total ?? 0) };
}

export async function estadisticas(idCiudadano) {
  const fila = await uno(
    `SELECT
       COUNT(*) AS total,
       COALESCE(SUM(CASE WHEN estatus = 'abierto' THEN 1 ELSE 0 END), 0) AS abiertos,
       COALESCE(SUM(CASE WHEN estatus = 'en_proceso' THEN 1 ELSE 0 END), 0) AS en_proceso,
       COALESCE(SUM(CASE WHEN estatus = 'resuelto' THEN 1 ELSE 0 END), 0) AS resueltos,
       COALESCE(SUM(CASE WHEN estatus = 'cancelado' THEN 1 ELSE 0 END), 0) AS cancelados
     FROM reportes
     WHERE id_ciudadano = ?`,
    [idCiudadano]
  );

  return {
    total: Number(fila?.total ?? 0),
    abiertos: Number(fila?.abiertos ?? 0),
    en_proceso: Number(fila?.en_proceso ?? 0),
    resueltos: Number(fila?.resueltos ?? 0),
    cancelados: Number(fila?.cancelados ?? 0)
  };
}

export function buscarPorId(id) {
  return uno(
    `SELECT
       ${CAMPOS_RESUMEN},
       r.id_ciudadano,
       r.id_supervisor,
       r.latitud,
       r.longitud,
       r.direccion_aproximada,
       r.codigo_postal,
       r.token_publico,
       (SELECT COUNT(*) FROM confirmaciones c WHERE c.id_reporte = r.id)
         AS confirmaciones
     FROM reportes r
     JOIN categorias c ON c.id = r.id_categoria
     LEFT JOIN cuadrillas cu ON cu.id = r.id_cuadrilla
     WHERE r.id = ?
     LIMIT 1`,
    [id]
  );
}

export function buscarPorToken(token) {
  return uno(
    `SELECT
       r.id,
       r.folio,
       r.titulo,
       r.descripcion,
       r.colonia,
       r.nivel_riesgo,
       r.estatus,
       r.fecha_creacion,
       r.fecha_limite,
       r.fecha_cierre,
       c.nombre AS categoria
     FROM reportes r
     JOIN categorias c ON c.id = r.id_categoria
     WHERE r.token_publico = ?
     LIMIT 1`,
    [token]
  );
}

export function listarEvidencias(idReporte) {
  return q(
    `SELECT id, url, tipo, descripcion, fecha
     FROM evidencias
     WHERE id_reporte = ?
     ORDER BY fecha ASC, id ASC`,
    [idReporte]
  );
}

export function listarHistorial(idReporte, { incluirUsuario = false } = {}) {
  return q(
    `SELECT
       h.id,
       h.accion,
       h.estatus_anterior,
       h.estatus_nuevo,
       h.comentario,
       h.id_cuadrilla,
       h.fecha,
       cu.nombre AS cuadrilla,
       ${incluirUsuario ? 'u.nombre AS usuario' : 'NULL AS usuario'}
     FROM historial h
     LEFT JOIN usuarios u ON u.id = h.id_usuario
     LEFT JOIN cuadrillas cu ON cu.id = h.id_cuadrilla
     WHERE h.id_reporte = ?
     ORDER BY h.fecha ASC, h.id ASC`,
    [idReporte]
  );
}

export function buscarEncuesta(idReporte) {
  return uno(
    `SELECT calificacion, comentarios, fecha
     FROM encuestas
     WHERE id_reporte = ?
     LIMIT 1`,
    [idReporte]
  );
}

export async function buscarParaEncuesta(cx, id) {
  const [filas] = await cx.query(
    `SELECT id, folio, id_ciudadano, estatus
     FROM reportes
     WHERE id = ?
     FOR UPDATE`,
    [id]
  );
  return filas[0] ?? null;
}

export async function insertarEncuesta(
  cx,
  { idReporte, idCiudadano, calificacion, comentarios }
) {
  const [resultado] = await cx.query(
    `INSERT INTO encuestas
       (id_reporte, id_ciudadano, calificacion, comentarios)
     VALUES (?, ?, ?, ?)`,
    [idReporte, idCiudadano, calificacion, comentarios]
  );
  return resultado.insertId;
}

export async function contarCreadosHoy(idCiudadano) {
  const fila = await uno(
    `SELECT COUNT(*) AS total
     FROM reportes
     WHERE id_ciudadano = ? AND fecha_creacion >= CURRENT_DATE`,
    [idCiudadano]
  );
  return Number(fila?.total ?? 0);
}

export function buscarDuplicados({
  idCategoria,
  latitud,
  longitud,
  radioM
}) {
  return q(
    `SELECT *
     FROM (
       SELECT
         r.id,
         r.folio,
         r.titulo,
         r.estatus,
         r.fecha_creacion,
         ROUND(
           6371000 * 2 * ASIN(
             SQRT(
               POWER(SIN(RADIANS(? - r.latitud) / 2), 2)
               + COS(RADIANS(?)) * COS(RADIANS(r.latitud))
               * POWER(SIN(RADIANS(? - r.longitud) / 2), 2)
             )
           )
         ) AS distancia_m
       FROM reportes r
       WHERE r.id_categoria = ?
         AND r.estatus IN ('abierto', 'en_proceso')
     ) AS cercanos
     WHERE distancia_m <= ?
     ORDER BY distancia_m ASC
     LIMIT 5`,
    [latitud, latitud, longitud, idCategoria, radioM]
  );
}

export async function buscarParaConfirmar(cx, id) {
  const [filas] = await cx.query(
    `SELECT id, id_ciudadano, estatus
     FROM reportes
     WHERE id = ?
     FOR UPDATE`,
    [id]
  );
  return filas[0] ?? null;
}

export async function buscarConfirmacion(cx, { idReporte, idUsuario }) {
  const [filas] = await cx.query(
    `SELECT id
     FROM confirmaciones
     WHERE id_reporte = ? AND id_usuario = ?
     LIMIT 1`,
    [idReporte, idUsuario]
  );
  return filas[0] ?? null;
}

export async function insertarConfirmacion(cx, { idReporte, idUsuario }) {
  await cx.query(
    `INSERT INTO confirmaciones (id_reporte, id_usuario)
     VALUES (?, ?)`,
    [idReporte, idUsuario]
  );
}

export async function contarConfirmaciones(idReporte) {
  const fila = await uno(
    `SELECT COUNT(*) AS total
     FROM confirmaciones
     WHERE id_reporte = ?`,
    [idReporte]
  );
  return Number(fila?.total ?? 0);
}

export async function insertar(cx, datos) {
  const [resultado] = await cx.query(
    `INSERT INTO reportes
       (folio, id_ciudadano, id_categoria, titulo, descripcion,
        latitud, longitud, colonia, codigo_postal, direccion_aproximada,
        nivel_riesgo, estatus, prioridad, token_publico, fecha_limite)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'abierto', ?, ?, ?)`,
    [
      datos.folioTemporal,
      datos.idCiudadano,
      datos.idCategoria,
      datos.titulo,
      datos.descripcion,
      datos.latitud,
      datos.longitud,
      datos.colonia,
      datos.codigoPostal,
      datos.direccionAproximada,
      datos.nivelRiesgo,
      datos.prioridad,
      datos.tokenPublico,
      datos.fechaLimite
    ]
  );

  return resultado.insertId;
}

export async function actualizarFolio(cx, id, folio) {
  await cx.query('UPDATE reportes SET folio = ? WHERE id = ?', [folio, id]);
}

export async function registrarHistorial(
  cx,
  {
    idReporte,
    idUsuario,
    accion = 'cambio_estatus',
    estatusAnterior = null,
    estatusNuevo = null,
    comentario = null,
    idCuadrilla = null
  }
) {
  const [resultado] = await cx.query(
    `INSERT INTO historial
       (id_reporte, id_usuario, id_cuadrilla, accion,
        estatus_anterior, estatus_nuevo, comentario)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      idReporte,
      idUsuario,
      idCuadrilla,
      accion,
      estatusAnterior,
      estatusNuevo,
      comentario
    ]
  );

  return resultado.insertId;
}

export async function insertarEvidencia(
  cx,
  { idReporte, idUsuario, url, tipo, descripcion }
) {
  const [resultado] = await cx.query(
    `INSERT INTO evidencias
       (id_reporte, id_usuario, url, tipo, descripcion)
     VALUES (?, ?, ?, ?, ?)`,
    [idReporte, idUsuario, url, tipo, descripcion]
  );

  return resultado.insertId;
}

export async function buscarParaOperar(cx, id) {
  const [filas] = await cx.query(
    `SELECT id, folio, titulo, id_ciudadano, id_categoria, estatus,
            id_cuadrilla, nivel_riesgo, prioridad, fecha_creacion,
            fecha_limite
     FROM reportes
     WHERE id = ?
     FOR UPDATE`,
    [id]
  );
  return filas[0] ?? null;
}

export async function actualizarEstatus(
  cx,
  { id, estatus, idSupervisor, fechaCierre = null }
) {
  await cx.query(
    `UPDATE reportes
     SET estatus = ?,
         id_supervisor = ?,
         fecha_cierre = ?
     WHERE id = ?`,
    [estatus, idSupervisor, fechaCierre, id]
  );
}

export async function actualizarCuadrilla(
  cx,
  { id, idCuadrilla, idSupervisor }
) {
  await cx.query(
    `UPDATE reportes
     SET id_cuadrilla = ?,
         id_supervisor = ?
     WHERE id = ?`,
    [idCuadrilla, idSupervisor, id]
  );
}

export async function actualizarCategoria(
  cx,
  { id, idCategoria, fechaLimite, idSupervisor }
) {
  await cx.query(
    `UPDATE reportes
     SET id_categoria = ?,
         fecha_limite = ?,
         id_supervisor = ?
     WHERE id = ?`,
    [idCategoria, fechaLimite, idSupervisor, id]
  );
}

export async function actualizarPrioridad(
  cx,
  { id, prioridad, idSupervisor }
) {
  await cx.query(
    `UPDATE reportes
     SET prioridad = ?,
         id_supervisor = ?
     WHERE id = ?`,
    [prioridad, idSupervisor, id]
  );
}

export async function contarEvidenciasCierre(idReporte) {
  const fila = await uno(
    `SELECT COUNT(*) AS total
     FROM evidencias
     WHERE id_reporte = ? AND tipo = 'cierre'`,
    [idReporte]
  );
  return Number(fila?.total ?? 0);
}

export async function buscarParaCancelar(cx, id) {
  const [filas] = await cx.query(
    `SELECT id, id_ciudadano, estatus
     FROM reportes
     WHERE id = ?
     FOR UPDATE`,
    [id]
  );
  return filas[0] ?? null;
}

export async function marcarCancelado(cx, id) {
  await cx.query(
    `UPDATE reportes
     SET estatus = 'cancelado', fecha_cierre = NOW()
     WHERE id = ?`,
    [id]
  );
}

export function aResumenDTO(fila) {
  if (!fila) return null;

  return {
    id: Number(fila.id),
    folio: fila.folio,
    titulo: fila.titulo,
    descripcion: fila.descripcion,
    categoria: fila.categoria,
    id_categoria: Number(fila.id_categoria),
    colonia: fila.colonia,
    nivel_riesgo: fila.nivel_riesgo,
    estatus: fila.estatus,
    prioridad: Number(fila.prioridad ?? 0),
    id_cuadrilla: aNumero(fila.id_cuadrilla),
    cuadrilla: fila.cuadrilla ?? null,
    fecha_creacion: aISO(fila.fecha_creacion),
    fecha_limite: aISO(fila.fecha_limite),
    fecha_cierre: aISO(fila.fecha_cierre),
    tiene_encuesta: Boolean(fila.tiene_encuesta)
  };
}

export function aEvidenciaDTO(fila) {
  return {
    id: Number(fila.id),
    url: fila.url,
    tipo: fila.tipo,
    descripcion: fila.descripcion,
    fecha: aISO(fila.fecha)
  };
}

export function aHistorialDTO(fila) {
  return {
    id: Number(fila.id),
    accion: fila.accion,
    estatus_anterior: fila.estatus_anterior,
    estatus_nuevo: fila.estatus_nuevo,
    comentario: fila.comentario,
    id_cuadrilla: aNumero(fila.id_cuadrilla),
    cuadrilla: fila.cuadrilla ?? null,
    fecha: aISO(fila.fecha),
    usuario: fila.usuario ?? null
  };
}

export function aEncuestaDTO(fila) {
  if (!fila) return null;
  return {
    calificacion: Number(fila.calificacion),
    comentarios: fila.comentarios,
    fecha: aISO(fila.fecha)
  };
}

export function aDetalleDTO(fila, { evidencias, historial, encuesta }) {
  return {
    ...aResumenDTO(fila),
    latitud: Number(fila.latitud),
    longitud: Number(fila.longitud),
    direccion_aproximada: fila.direccion_aproximada,
    codigo_postal: fila.codigo_postal,
    cuadrilla: fila.cuadrilla ?? null,
    confirmaciones: Number(fila.confirmaciones ?? 0),
    evidencias: evidencias.map(aEvidenciaDTO),
    historial: historial.map(aHistorialDTO),
    encuesta: aEncuestaDTO(encuesta)
  };
}

export function aPublicoDTO(fila, { evidencias, historial }) {
  return {
    folio: fila.folio,
    titulo: fila.titulo,
    descripcion: fila.descripcion,
    categoria: fila.categoria,
    colonia: fila.colonia,
    nivel_riesgo: fila.nivel_riesgo,
    estatus: fila.estatus,
    fecha_creacion: aISO(fila.fecha_creacion),
    fecha_limite: aISO(fila.fecha_limite),
    fecha_cierre: aISO(fila.fecha_cierre),
    evidencias: evidencias.map((evidencia) => ({
      url: evidencia.url,
      tipo: evidencia.tipo,
      fecha: aISO(evidencia.fecha)
    })),
    historial: historial.map((item) => ({
      estatus_anterior: item.estatus_anterior,
      estatus_nuevo: item.estatus_nuevo,
      fecha: aISO(item.fecha)
    }))
  };
}
