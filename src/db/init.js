import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import mysql from 'mysql2/promise';
import { env } from '../config/env.js';
import { esPostgres, pool } from '../config/db.js';

export async function inicializarBase({ silencioso = false } = {}) {
  const log = (...args) => {
    if (!silencioso) console.log(...args);
  };

  if (esPostgres) {
    log('Aplicando esquema PostgreSQL...');
    const esquema = await fs.readFile(
      path.join(env.raiz, 'src', 'db', 'schema.postgres.sql'),
      'utf8'
    );
    await pool.query(esquema);
  } else {
    const conexion = await mysql.createConnection({
      host: env.db.host,
      port: env.db.port,
      user: env.db.user,
      password: env.db.password,
      multipleStatements: true,
      charset: 'utf8mb4'
    });

    try {
      log(`Creando base de datos "${env.db.name}" si no existe...`);
      await conexion.query(
        `CREATE DATABASE IF NOT EXISTS \`${env.db.name}\`
         CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
      );
      await conexion.query(`USE \`${env.db.name}\``);

      log('Aplicando esquema...');
      const esquema = await fs.readFile(
        path.join(env.raiz, 'src', 'db', 'schema.sql'),
        'utf8'
      );
      await conexion.query(esquema);
    } finally {
      await conexion.end();
    }
  }

  const { sembrar } = await import('./seed.js');
  const resumen = await sembrar({ silencioso });

  log('');
  log(
    esPostgres
      ? 'Base de datos PostgreSQL lista.'
      : `Base de datos "${env.db.name}" lista.`
  );
  return resumen;
}

const ejecutadoDirectamente =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (ejecutadoDirectamente) {
  inicializarBase()
    .then(async () => {
      const { cerrarPool } = await import('../config/db.js');
      await cerrarPool();
      process.exit(0);
    })
    .catch((error) => {
      console.error('');
      console.error('No se pudo inicializar la base de datos.');
      console.error(`  ${error.code ?? ''} ${error.message}`.trim());
      console.error('');
      if (esPostgres) {
        console.error('Revisa que DATABASE_URL apunte a tu proyecto de Supabase.');
      } else {
        console.error('Revisa que MySQL esté encendido y que DB_USER/DB_PASSWORD');
        console.error('en el archivo .env sean correctos.');
      }
      process.exit(1);
    });
}
