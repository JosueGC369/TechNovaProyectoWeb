import mysql from 'mysql2/promise';
import pg from 'pg';
import { env } from './env.js';

export const esPostgres = Boolean(process.env.DATABASE_URL);

const { Pool } = pg;

pg.types.setTypeParser(20, (valor) => Number(valor));
pg.types.setTypeParser(1700, (valor) => Number(valor));

function crearPoolPostgres() {
  const cadena = process.env.DATABASE_URL;
  const sinSSL = /sslmode=disable/i.test(cadena);

  return new Pool({
    connectionString: cadena,
    ssl: sinSSL ? false : { rejectUnauthorized: false },
    max: 3,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 15_000
  });
}

function crearPoolMySQL() {
  const pool = mysql.createPool({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    database: env.db.name,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    charset: 'utf8mb4',
    timezone: 'Z',
    decimalNumbers: true,
    dateStrings: false
  });

  pool.on('connection', (conexion) => {
    conexion.query("SET time_zone = '+00:00'");
  });

  return pool;
}

export const pool = esPostgres ? crearPoolPostgres() : crearPoolMySQL();

function convertirPlaceholders(sql) {
  let indice = 0;
  return sql.replace(/\?/g, () => `$${++indice}`);
}

function esEscritura(sql) {
  return /^\s*(INSERT|UPDATE|DELETE)\b/i.test(sql);
}

function esInsercion(sql) {
  return /^\s*INSERT\b/i.test(sql);
}

function prepararSql(sql) {
  let texto = sql;

  if (esInsercion(texto) && !/RETURNING\s+/i.test(texto)) {
    texto = `${texto.trim().replace(/;$/, '')} RETURNING id`;
  }

  return convertirPlaceholders(texto);
}

async function ejecutarCon(executor, sql, parametros = []) {
  const texto = prepararSql(sql);
  const resultado = await executor.query(texto, parametros);

  if (!esEscritura(sql)) {
    return resultado.rows;
  }

  return {
    insertId: Number(resultado.rows?.[0]?.id ?? 0),
    affectedRows: resultado.rowCount ?? 0,
    rowCount: resultado.rowCount ?? 0,
    rows: resultado.rows ?? []
  };
}

function clienteCompatible(conexion) {
  return {
    query(sql, parametros = []) {
      return ejecutarCon(conexion, sql, parametros).then((resultado) => [
        resultado
      ]);
    }
  };
}

export async function uno(sql, parametros = []) {
  const filas = await q(sql, parametros);
  return filas[0] ?? null;
}

export function horasEntre(inicio, fin) {
  return esPostgres
    ? `EXTRACT(EPOCH FROM (${fin} - ${inicio})) / 3600`
    : `TIMESTAMPDIFF(HOUR, ${inicio}, ${fin})`;
}

export function textoContiene(campo) {
  return esPostgres ? `${campo} ILIKE ?` : `${campo} LIKE ?`;
}

export function conflictoCategoriasSQL() {
  return esPostgres
    ? `ON CONFLICT (nombre) DO UPDATE SET
         descripcion = EXCLUDED.descripcion,
         tiempo_max_horas = EXCLUDED.tiempo_max_horas,
         icono = EXCLUDED.icono,
         activa = 1`
    : `ON DUPLICATE KEY UPDATE
         descripcion = VALUES(descripcion),
         tiempo_max_horas = VALUES(tiempo_max_horas),
         icono = VALUES(icono),
         activa = 1`;
}

export function conflictoUsuariosSQL() {
  return esPostgres
    ? `ON CONFLICT (correo) DO UPDATE SET
         nombre = EXCLUDED.nombre,
         contrasena_hash = EXCLUDED.contrasena_hash,
         rol = EXCLUDED.rol,
         estado = 'activo',
         correo_verificado = 1`
    : `ON DUPLICATE KEY UPDATE
         nombre = VALUES(nombre),
         contrasena_hash = VALUES(contrasena_hash),
         rol = VALUES(rol),
         estado = 'activo',
         correo_verificado = 1`;
}
