import path from 'node:path';
import { mkdir } from 'node:fs/promises';
import express from 'express';
import session from 'express-session';
import helmet from 'helmet';
import { env } from './config/env.js';
import { crearAlmacenSesiones } from './config/session.js';
import { routerApi, routerSalud } from './routes/index.js';
import { cargarUsuarioActual } from './middleware/auth.js';
import { verificarOrigen } from './middleware/seguridad.js';
import { noEncontradoApi, manejadorErrores } from './middleware/errores.js';

const PAGINAS_DESACTIVADAS = new Set([
  '/admin-usuarios',
  '/admin-usuarios.html'
]);
const PAGINAS_PRIVADAS = new Set([
  '/app',
  '/app.html',
  '/mapa',
  '/mapa.html',
  '/mis-reportes',
  '/mis-reportes.html',
  '/reporte-nuevo',
  '/reporte-nuevo.html',
  '/reporte',
  '/reporte.html',
  '/admin',
  '/admin.html',
  '/admin-metricas',
  '/admin-metricas.html',
  '/admin-supervisores',
  '/admin-supervisores.html',
  '/notificaciones',
  '/notificaciones.html',
  '/perfil',
  '/perfil.html',
  '/encuesta',
  '/encuesta.html'
]);
const PAGINAS_STAFF = new Set([
  '/admin',
  '/admin.html',
  '/admin-metricas',
  '/admin-metricas.html'
]);
const PAGINAS_CIUDADANO = new Set([
  '/app',
  '/app.html',
  '/mis-reportes',
  '/mis-reportes.html',
  '/reporte-nuevo',
  '/reporte-nuevo.html',
  '/encuesta',
  '/encuesta.html'
]);
const PAGINAS_ADMIN = new Set([
  '/admin-usuarios',
  '/admin-usuarios.html',
  '/admin-supervisores',
  '/admin-supervisores.html'
]);
const PAGINAS_SOLO_ANONIMAS = new Set([
  '/login',
  '/login.html',
  '/registro',
  '/registro.html'
]);
const PREFIJOS_ESTATICOS = ['/css/', '/js/', '/img/', '/uploads/', '/favicon'];
const RUTA_VISTAS = path.join(env.raiz, 'vistas');
const RUTA_PUBLICA = path.join(env.raiz, 'public');

export async function crearApp() {
  const { store, cerrar } = await crearAlmacenSesiones();
  const app = express();

  await mkdir(env.uploadDir, { recursive: true }).catch(() => {});

  app.disable('x-powered-by');
  if (env.produccion) app.set('trust proxy', 1);

  app.use((req, res, next) => {
    if (req.path === '/health' || req.path === '/api' || req.path.startsWith('/api/')) {
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('Pragma', 'no-cache');
    }

    next();
  });

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", 'https://unpkg.com'],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://unpkg.com'],
          imgSrc: [
            "'self'",
            'data:',
            'blob:',
            'https://unpkg.com',
            'https://tiles.openfreemap.org',
            'https://*.openfreemap.org',
            'https://*.supabase.co'
          ],
          connectSrc: [
            "'self'",
            'https://tiles.openfreemap.org',
            'https://*.openfreemap.org'
          ],
          fontSrc: ["'self'"],
          workerSrc: ["'self'", 'blob:'],
          childSrc: ["'self'", 'blob:'],
          objectSrc: ["'none'"],
          baseUri: ["'self'"],
          formAction: ["'self'"],
          frameAncestors: ["'none'"],
          upgradeInsecureRequests: env.produccion ? [] : null
        }
      },
      crossOriginEmbedderPolicy: false
    })
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false, limit: '1mb' }));

  app.use(
    session({
      name: env.sesion.nombre,
      secret: env.sesion.secreto,
      store,
      resave: false,
      saveUninitialized: false,
      rolling: false,
      cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: env.produccion,
        maxAge: env.sesion.maxAgeMs,
        path: '/'
      }
    })
  );

  app.use((req, res, next) => {
    if (PREFIJOS_ESTATICOS.some((prefijo) => req.path.startsWith(prefijo))) {
      return next();
    }

    return cargarUsuarioActual(req, res, next);
  });

  app.use(verificarOrigen);

  app.use('/health', routerSalud);
  app.use('/api', routerApi);
  app.use('/api', noEncontradoApi);

  app.use(
    '/uploads',
    express.static(env.uploadDir, {
      fallthrough: true,
      index: false,
      dotfiles: 'deny',
      maxAge: '7d',
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
      }
    })
  );
  app.use((req, res, next) => {
    const ruta = req.path.toLowerCase();

    if (PAGINAS_DESACTIVADAS.has(ruta)) {
      return res.status(404).sendFile(path.join(RUTA_VISTAS, '404.html'));
    }

    if (PAGINAS_PRIVADAS.has(ruta) && !req.session?.usuario) {
      const destino = `/login.html?next=${encodeURIComponent(req.originalUrl)}`;
      return res.redirect(302, destino);
    }

    const rol = req.session?.usuario?.rol;

    if (PAGINAS_SOLO_ANONIMAS.has(ruta) && req.session?.usuario) {
      return res.redirect(302, rol === 'ciudadano' ? '/app.html' : '/admin.html');
    }

    if (PAGINAS_CIUDADANO.has(ruta) && rol && rol !== 'ciudadano') {
      return res.redirect(302, '/admin.html');
    }

    if (PAGINAS_STAFF.has(ruta) && !['supervisor', 'admin'].includes(rol)) {
      return res.redirect(302, '/app.html');
    }

    if (PAGINAS_ADMIN.has(ruta) && rol !== 'admin') {
      return res.redirect(302, rol === 'supervisor' ? '/admin.html' : '/app.html');
    }

    next();
  });

  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();

    const pagina =
      req.path === '/'
        ? 'index'
        : req.path.replace(/^\/+/, '').replace(/\.html$/i, '').toLowerCase();

    if (!/^[a-z0-9-]+$/i.test(pagina)) return next();

    res.setHeader('Cache-Control', 'no-store');
    res.sendFile(path.join(RUTA_VISTAS, `${pagina}.html`), (error) => {
      if (error && !res.headersSent) next();
    });
  });

  app.use(
    express.static(RUTA_PUBLICA, {
      extensions: ['html'],
      setHeaders: (res, ruta) => {
        if (ruta.endsWith('.html')) {
          res.setHeader('Cache-Control', 'no-store');
        }
      }
    })
  );

  app.use((req, res) =>
    res.status(404).sendFile(path.join(RUTA_VISTAS, '404.html'))
  );

  app.use(manejadorErrores);

  app.locals.cerrar = cerrar;
  return app;
}

const app = await crearApp();

export default app;
