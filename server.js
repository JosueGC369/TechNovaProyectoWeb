import app from './src/app.js';
import { env } from './src/config/env.js';
import { cerrarPool } from './src/config/db.js';

export default app;

if (!process.env.VERCEL) {
  const servidor = app.listen(env.puerto, () => {
    console.log('');
    console.log('  ReportaMX — TechNova');
    console.log(`  Servidor: ${env.appUrl}`);
    console.log(`  Entorno:  ${env.nodeEnv}`);
    console.log('');
  });

  servidor.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`El puerto ${env.puerto} ya está en uso. Cambia PORT en .env.`);
      process.exit(1);
    }
    throw error;
  });

  let cerrando = false;

  async function apagar(senal) {
    if (cerrando) return;
    cerrando = true;
    console.log(`\n${senal}: cerrando servidor...`);

    servidor.close(async () => {
      try {
        await app.locals.cerrar();
        await cerrarPool();
      } catch (error) {
        console.error('Error al cerrar recursos:', error.message);
      }
      process.exit(0);
    });

    setTimeout(() => process.exit(1), 8000).unref();
  }

  process.on('SIGINT', () => apagar('SIGINT'));
  process.on('SIGTERM', () => apagar('SIGTERM'));
}
