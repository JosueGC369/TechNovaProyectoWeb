import pg from 'pg';
import { env } from './env.js';

export const esPostgres = Boolean(process.env.DATABASE_URL);

const { Pool } = pg;

pg.types.setTypeParser(20, (valor) => Number(valor));
pg.types.setTypeParser(1700, (valor) => Number(valor));

function crearPoolPostgres() {
  const cadena = process.env.DATABASE_URL;
  const sinSSL = /sslmode=disable/i.test(cadena);

  const pool = new Pool({
    connectionString: cadena,
    ssl: sinSSL ? false : { rejectUnauthorized: false },
    max: 3,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 15_000,
    keepAlive: true
  });

  pool.on('error', (error) => {
    console.error('Conexión inactiva de PostgreSQL cerrada:', error.code ?? error.message);
  });

  return pool;
}

async function crearPoolMySQL() {
  const { default: mysql } = await import('mysql2/promise');
  const pool = mysql.createPool({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    database: env.db.name,
    ssl: { rejectUnauthorized: false },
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

export const pool = esPostgres ? crearPoolPostgres() : await crearPoolMySQL();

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

export async function q(sql, parametros = []) {
  if (!esPostgres) {
    const [resultado] = await pool.query(sql, parametros);
    return resultado;
  }

  return ejecutarCon(pool, sql, parametros);
}

export async function uno(sql, parametros = []) {
  const filas = await q(sql, parametros);
  return filas[0] ?? null;
}

export async function transaccion(fn) {
  if (!esPostgres) {
    const conexion = await pool.getConnection();
    try {
      await conexion.beginTransaction();
      const resultado = await fn(conexion);
      await conexion.commit();
      return resultado;
    } catch (error) {
      await conexion.rollback();
      throw error;
    } finally {
      conexion.release();
    }
  }

  const conexion = await pool.connect();
  try {
    await conexion.query('BEGIN');
    const resultado = await fn(clienteCompatible(conexion));
    await conexion.query('COMMIT');
    return resultado;
  } catch (error) {
    await conexion.query('ROLLBACK');
    throw error;
  } finally {
    conexion.release();
  }
}

export async function cerrarPool() {
  if (esPostgres) {
    await pool.end();
    return;
  }

  await pool.end();
}

export function horasEntre(inicio, fin) {
  return esPostgres
    ? `EXTRACT(EPOCH FROM (${fin} - ${inicio})) / 3600`
    : `TIMESTAMPDIFF(HOUR, ${inicio}, ${fin})`;
}

export const ORDEN_ROLES_SQL = `
  CASE rol
    WHEN 'ciudadano' THEN 1
    WHEN 'supervisor' THEN 2
    WHEN 'admin' THEN 3
    ELSE 4
  END
`;

export function textoContiene(campo) {
  return esPostgres ? `${campo} ILIKE ?` : `${campo} LIKE ?`;
}

export function conflictoPermisosSQL() {
  return esPostgres
    ? `ON CONFLICT (rol, modulo) DO UPDATE SET
         puede_leer = EXCLUDED.puede_leer,
         puede_escribir = EXCLUDED.puede_escribir,
         puede_ejecutar = EXCLUDED.puede_ejecutar`
    : `ON DUPLICATE KEY UPDATE
         puede_leer = VALUES(puede_leer),
         puede_escribir = VALUES(puede_escribir),
         puede_ejecutar = VALUES(puede_ejecutar)`;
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

export function conflictoCuadrillasSQL() {
  return esPostgres
    ? `ON CONFLICT (nombre) DO UPDATE SET
         especialidad = EXCLUDED.especialidad,
         activa = 1`
    : `ON DUPLICATE KEY UPDATE
         especialidad = VALUES(especialidad),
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
