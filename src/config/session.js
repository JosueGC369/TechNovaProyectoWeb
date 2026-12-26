import session from 'express-session';
import crearAlmacenPg from 'connect-pg-simple';
import { env } from './env.js';
import { esPostgres, pool } from './db.js';

export async function crearAlmacenSesiones() {
  if (esPostgres) {
    const PgStore = crearAlmacenPg(session);
    const store = new PgStore({
      pool,
      tableName: 'sesiones',
      createTableIfMissing: false,
      ttl: Math.floor(env.sesion.maxAgeMs / 1000),
      pruneSessionInterval: 15 * 60,
      disableTouch: true
    });

    return {
      store,
      cerrar: async () => {}
    };
  }

  const [{ default: mysql }, { default: crearAlmacenMySQL }] = await Promise.all([
    import('mysql2'),
    import('express-mysql-session')
  ]);
  const MySQLStore = crearAlmacenMySQL(session);
  const poolSesiones = mysql.createPool({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    database: env.db.name,
    ssl: { rejectUnauthorized: false },
    waitForConnections: true,
    connectionLimit: 5,
    charset: 'utf8mb4'
  });

  const store = new MySQLStore(
    {
      createDatabaseTable: false,
      clearExpired: true,
      checkExpirationInterval: 15 * 60 * 1000,
      expiration: env.sesion.maxAgeMs,
      disableTouch: true,
      schema: {
        tableName: 'sesiones',
        columnNames: {
          session_id: 'session_id',
          expires: 'expires',
          data: 'data'
        }
      }
    },
    poolSesiones
  );

  return {
    store,
    cerrar: async () => {
      await store.close();
      await new Promise((resolver, rechazar) => {
        poolSesiones.end((error) => (error ? rechazar(error) : resolver()));
      });
    }
  };
}
