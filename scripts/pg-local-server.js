import { PGlite } from '@electric-sql/pglite';
import { createServer } from 'pglite-server';

const puerto = Number(process.env.PGLITE_PORT ?? 55432);
const db = new PGlite();

await db.waitReady;

const servidor = createServer(db);

servidor.listen(puerto, () => {
  console.log(`PostgreSQL de prueba escuchando en el puerto ${puerto}.`);
  console.log('Detén este proceso con Ctrl+C cuando termines.');
});

function cerrar() {
  servidor.close(async () => {
    await db.close();
    process.exit(0);
  });
}

process.on('SIGINT', cerrar);
process.on('SIGTERM', cerrar);
