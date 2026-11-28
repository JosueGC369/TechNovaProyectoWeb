import { horasEntre, q, textoContiene, uno } from '../config/db.js';

export async function estadisticas() {
  const fila = await uno(
    `SELECT
       COUNT(*) AS total_reportes,
       COALESCE(SUM(CASE WHEN estatus = 'resuelto' THEN 1 ELSE 0 END), 0) AS resueltos,
       ROUND(
         AVG(
           CASE
             WHEN estatus = 'resuelto' AND fecha_cierre IS NOT NULL
             THEN ${horasEntre('fecha_creacion', 'fecha_cierre')}
           END
         ),
         1
       ) AS tiempo_promedio_horas,
       COUNT(DISTINCT NULLIF(colonia, '')) AS colonias_atendidas
     FROM reportes`
  );

  return {
    total_reportes: Number(fila?.total_reportes ?? 0),
    resueltos: Number(fila?.resueltos ?? 0),
    tiempo_promedio_horas: Number(fila?.tiempo_promedio_horas ?? 0),
    colonias_atendidas: Number(fila?.colonias_atendidas ?? 0)
  };
}

export function mapaCalor({ colonia, idCategoria }) {
  const condiciones = ["r.estatus <> 'cancelado'"];
  const parametros = [];

  if (colonia) {
    condiciones.push(textoContiene('r.colonia'));
    parametros.push(`%${colonia}%`);
  }

  if (idCategoria) {
    condiciones.push('r.id_categoria = ?');
    parametros.push(idCategoria);
  }

  return q(
    `SELECT
       ROUND(r.latitud, 2) AS lat,
       ROUND(r.longitud, 2) AS lng,
       COUNT(*) AS peso
     FROM reportes r
     WHERE ${condiciones.join(' AND ')}
     GROUP BY ROUND(r.latitud, 2), ROUND(r.longitud, 2)
     ORDER BY peso DESC
     LIMIT 200`,
    parametros
  );
}

export function cercanos({ latitud, longitud, radioM }) {
  return q(
    `SELECT *
     FROM (
       SELECT
         r.id,
         r.folio,
         r.titulo,
         r.descripcion,
         r.colonia,
         r.estatus,
         c.nombre AS categoria,
         (SELECT COUNT(*) FROM confirmaciones co WHERE co.id_reporte = r.id)
           AS confirmaciones,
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
       JOIN categorias c ON c.id = r.id_categoria
       WHERE r.estatus IN ('abierto', 'en_proceso')
     ) AS cercanos
     WHERE distancia_m <= ?
     ORDER BY distancia_m ASC
     LIMIT 50`,
    [latitud, latitud, longitud, radioM]
  );
}

export function aCeldaDTO(fila) {
  return {
    lat: Number(fila.lat),
    lng: Number(fila.lng),
    peso: Number(fila.peso)
  };
}

export function aCercanoDTO(fila) {
  return {
    id: Number(fila.id),
    folio: fila.folio,
    titulo: fila.titulo,
    descripcion: fila.descripcion,
    colonia: fila.colonia,
    categoria: fila.categoria,
    estatus: fila.estatus,
    confirmaciones: Number(fila.confirmaciones ?? 0),
    distancia_m: Number(fila.distancia_m)
  };
}
