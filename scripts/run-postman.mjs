import { spawnSync } from 'node:child_process';
import { q, cerrarPool } from '../src/config/db.js';
import { eliminarCarpetaReporte } from '../src/utils/archivos.js';

const COLECCION = 'postman/collections/ReportaMX';
const ENTORNO = 'postman/environments/ReportaMX Local.environment.yaml';

async function limpiarDatosPostman() {
  try {
    const reportes = await q(
      `SELECT r.id
       FROM reportes r
       JOIN usuarios u ON u.id = r.id_ciudadano
       WHERE u.correo LIKE 'postman.%@technova.mx'`
    );

    for (const reporte of reportes) {
      await eliminarCarpetaReporte(reporte.id);
    }

    await q(
      `DELETE FROM reportes
       WHERE id_ciudadano IN (
         SELECT id FROM usuarios WHERE correo LIKE 'postman.%@technova.mx'
       )`
    );
    await q("DELETE FROM usuarios WHERE correo LIKE 'postman.%@technova.mx'");
    await q("DELETE FROM sesiones WHERE data LIKE '%postman.%@technova.mx%'");
  } catch (error) {
    console.error('No se pudieron limpiar los datos de Postman:', error.message);
  }
}

console.log('\nEjecutando la colección Postman contra el servidor local…\n');

await limpiarDatosPostman();

const resultado = spawnSync(
  'postman',
  [
    'collection',
    'run',
    COLECCION,
    '-e',
    ENTORNO,
    '--report-events=false',
    '--working-dir',
    '.'
  ],
  {
    stdio: 'inherit',
    shell: false
  }
);

if (resultado.error) {
  console.error('');
  console.error('No se pudo ejecutar Postman CLI:', resultado.error.message);
  console.error('Instala Postman CLI y vuelve a intentar con: npm run test:postman');
  console.error('');
}

await limpiarDatosPostman();
await cerrarPool();

process.exit(resultado.error ? 1 : (resultado.status ?? 1));
