import 'dotenv/config';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ARGUMENTOS = process.argv.slice(2);
const DESTINO = ARGUMENTOS.find((argumento) => !argumento.startsWith('--'));
const BASE = (
  DESTINO ?? process.env.DIAG_URL ?? `http://localhost:${process.env.PORT ?? 3000}`
).replace(/\/$/, '');
const PASSWORD = process.env.DIAG_PASSWORD ?? 'Demo#2026';
const CON_DB = ARGUMENTOS.includes('--db');

const CUENTAS = {
  ciudadano: 'ciudadano@technova.mx',
  supervisor: 'supervisor@technova.mx',
  admin: 'admin@technova.mx'
};

let correctas = 0;
let avisos = 0;
const fallos = [];

function ok(texto, detalle = '') {
  correctas += 1;
  console.log(`[OK]    ${texto}${detalle ? ` — ${detalle}` : ''}`);
}

function aviso(texto, detalle = '') {
  avisos += 1;
  console.log(`[AVISO] ${texto}${detalle ? ` — ${detalle}` : ''}`);
}

function falla(texto, detalle = '') {
  fallos.push(`${texto}${detalle ? ` — ${detalle}` : ''}`);
  console.log(`[FALLA] ${texto}${detalle ? ` — ${detalle}` : ''}`);
}

function comprobar(condicion, texto, detalle = '') {
  if (condicion) ok(texto, detalle);
  else falla(texto, detalle);
}

function guardarCookie(respuesta) {
  const galletas = respuesta.headers.getSetCookie?.() ?? [];
  const sesion = galletas.find((c) => c.startsWith('technova.sid='));
  return sesion ? sesion.split(';')[0] : '';
}

async function pedir(ruta, cookie = '', opciones = {}) {
  const respuesta = await fetch(`${BASE}${ruta}`, {
    ...opciones,
    headers: {
      ...(opciones.headers ?? {}),
      ...(cookie ? { Cookie: cookie } : {})
    },
    redirect: 'manual'
  });
  return respuesta;
}

async function json(ruta, cookie = '') {
  const respuesta = await pedir(ruta, cookie);
  let datos = null;
  try {
    datos = await respuesta.json();
  } catch {
  }
  return { respuesta, datos };
}

async function login(correo) {
  const respuesta = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ correo, password: PASSWORD }),
    redirect: 'manual'
  });
  if (!respuesta.ok) {
    throw new Error(`No se pudo iniciar sesión con ${correo}: HTTP ${respuesta.status}`);
  }
  return guardarCookie(respuesta);
}

function titulo(html) {
  return html.match(/<title>(.*?)<\/title>/i)?.[1] ?? '';
}

console.log('');
console.log('Diagnóstico de ReportaMX / TechNova');
console.log(`Destino: ${BASE}`);
console.log(`Proyecto: ${RAIZ}`);
console.log('');

// 1. Salud, seguridad y configuración del servidor.
{
  const respuesta = await pedir('/health');
  const datos = await respuesta.json().catch(() => null);
  comprobar(
    respuesta.status === 200 && datos?.data?.db === 'up',
    'GET /health responde 200 y la base de datos está disponible',
    `HTTP ${respuesta.status}`
  );

  const csp = respuesta.headers.get('content-security-policy') ?? '';
  comprobar(
    csp.includes('tiles.openfreemap.org') && csp.includes('worker-src') && csp.includes('blob:'),
    'La CSP permite MapLibre, OpenFreeMap y workers blob:'
  );
  comprobar(
    (respuesta.headers.get('x-content-type-options') ?? '').includes('nosniff'),
    'La respuesta incluye X-Content-Type-Options: nosniff'
  );
}

// 2. Páginas públicas.
{
  const inicio = await pedir('/');
  const html = await inicio.text();
  comprobar(inicio.status === 200 && html.includes('ReportaMX'), 'GET / sirve la portada', `HTTP ${inicio.status}`);

  const loginPagina = await pedir('/login.html');
  const htmlLogin = await loginPagina.text();
  comprobar(
    loginPagina.status === 200 && /Inicia sesión/i.test(htmlLogin),
    'GET /login.html sirve el formulario de acceso',
    titulo(htmlLogin)
  );

  const registro = await pedir('/registro.html');
  comprobar(registro.status === 200, 'GET /registro.html sirve el registro', `HTTP ${registro.status}`);

  const verificar = await pedir('/verificar.html');
  comprobar(verificar.status === 200, 'GET /verificar.html sirve la verificación', `HTTP ${verificar.status}`);

  const mapa = await pedir('/mapa.html');
  const ubicacion = mapa.headers.get('location') ?? '';
  const mapaAccesible = mapa.status === 200 || (mapa.status === 302 && ubicacion.includes('/login.html'));
  comprobar(mapaAccesible, 'GET /mapa.html responde (público o protegido por sesión)', `HTTP ${mapa.status}`);

  const inexistente = await pedir('/pagina-que-no-existe');
  comprobar(inexistente.status === 404, 'Una ruta inexistente responde 404', `HTTP ${inexistente.status}`);
}

// 3. Sesiones y páginas por rol.
const sesiones = {};
for (const [rol, correo] of Object.entries(CUENTAS)) {
  try {
    sesiones[rol] = await login(correo);
    const { respuesta, datos } = await json('/api/auth/me', sesiones[rol]);
    comprobar(
      respuesta.status === 200 && datos?.data?.usuario?.rol === rol,
      `La cuenta ${rol} inicia sesión y /api/auth/me devuelve su rol`,
      correo
    );
  } catch (error) {
    falla(`No se pudo iniciar sesión como ${rol}`, error.message);
  }
}

const paginasPorRol = {
  ciudadano: ['/app.html', '/mis-reportes.html', '/reporte-nuevo.html', '/perfil.html', '/notificaciones.html', '/mapa.html', '/encuesta.html', '/reporte.html?id=1'],
  supervisor: ['/admin.html', '/admin-metricas.html', '/mapa.html', '/notificaciones.html'],
  admin: ['/admin.html', '/admin-metricas.html', '/admin-supervisores.html', '/mapa.html']
};

for (const [rol, paginas] of Object.entries(paginasPorRol)) {
  if (!sesiones[rol]) continue;
  for (const pagina of paginas) {
    const respuesta = await pedir(pagina, sesiones[rol]);
    comprobar(respuesta.status === 200, `${rol}: GET ${pagina} responde 200`, `HTTP ${respuesta.status}`);
  }
}

{
  const respuesta = await pedir('/admin-usuarios.html', sesiones.admin ?? '');
  if (respuesta.status === 404) {
    aviso('La pantalla /admin-usuarios.html está desactivada en esta versión', 'HTTP 404');
  } else {
    comprobar(respuesta.status === 200, 'GET /admin-usuarios.html responde 200', `HTTP ${respuesta.status}`);
  }
}

// 4. APIs públicas y por rol.
const apis = [
  ['anonimo', '/api/categorias'],
  ['anonimo', '/api/publico/estadisticas'],
  ['anonimo', '/api/publico/mapa-calor'],
  ['ciudadano', '/api/reportes/mios'],
  ['ciudadano', '/api/reportes/mios/estadisticas'],
  ['ciudadano', '/api/notificaciones'],
  ['supervisor', '/api/reportes?pagina=1'],
  ['supervisor', '/api/admin/metricas'],
  ['admin', '/api/admin/metricas'],
  ['admin', '/api/admin/encuestas/metricas'],
  ['admin', '/api/admin/permisos']
];

for (const [rol, ruta] of apis) {
  const cookie = rol === 'anonimo' ? '' : sesiones[rol];
  if (rol !== 'anonimo' && !cookie) continue;
  const { respuesta, datos } = await json(ruta, cookie);
  comprobar(
    respuesta.status === 200 && datos?.ok === true,
    `${rol}: GET ${ruta} responde 200`,
    datos?.error?.codigo ?? `HTTP ${respuesta.status}`
  );
}

// 5. Datos agregados del mapa y cercanos.
{
  const { respuesta, datos } = await json('/api/publico/mapa-calor');
  const celdas = datos?.data?.celdas ?? [];
  const sinIdentidad = celdas.every(
    (celda) => typeof celda.lat === 'number' && typeof celda.lng === 'number' && celda.id === undefined
  );
  comprobar(
    respuesta.status === 200 && celdas.length >= 1 && sinIdentidad,
    'El mapa devuelve celdas agregadas sin identificadores de reportes',
    `${celdas.length} celdas`
  );

  const cercanos = await json(
    '/api/reportes/cercanos?lat=19.4326&lng=-99.1332&radio_m=1000',
    sesiones.ciudadano ?? ''
  );
  comprobar(
    cercanos.respuesta.status === 200 && cercanos.datos?.ok === true,
    'GET /api/reportes/cercanos responde 200',
    `HTTP ${cercanos.respuesta.status}`
  );
}

// 6. Recursos estáticos referenciados por las vistas.
{
  const vistas = (await readdir(path.join(RAIZ, 'vistas'))).filter((archivo) => archivo.endsWith('.html'));
  const recursos = new Set();
  for (const vista of vistas) {
    const html = await readFile(path.join(RAIZ, 'vistas', vista), 'utf8');
    for (const coincidencia of html.matchAll(/(?:src|href)="(\/(?:css|js|img)\/[^"?#]+)"/g)) {
      recursos.add(coincidencia[1]);
    }
  }

  let fallidos = 0;
  for (const recurso of [...recursos].sort()) {
    const respuesta = await pedir(recurso);
    if (respuesta.status !== 200) {
      fallidos += 1;
      falla(`Recurso estático ${recurso}`, `HTTP ${respuesta.status}`);
    }
  }
  if (fallidos === 0) {
    ok(`Los ${recursos.size} recursos estáticos referenciados por las vistas responden 200`);
  }
}

// 7. Base de datos directa (opcional con --db).
if (CON_DB) {
  try {
    const { q, cerrarPool } = await import('../src/config/db.js');
    const fila = await q('SELECT 1 AS uno');
    comprobar(Number(fila[0]?.uno) === 1, 'Conexión directa a la base de datos');

    const tablas = await q(
      `SELECT COUNT(*) AS total FROM information_schema.tables
        WHERE table_schema = DATABASE()`
    );
    aviso('Tablas visibles en la base local', String(tablas[0]?.total ?? '0'));
    await cerrarPool();
  } catch (error) {
    falla('No se pudo conectar directamente a la base de datos', error.message);
  }
}

console.log('');
console.log(`Resumen: ${correctas} correctas, ${avisos} aviso(s), ${fallos.length} fallo(s).`);
if (fallos.length > 0) {
  console.log('');
  console.log('Fallos:');
  for (const item of fallos) console.log(`  - ${item}`);
  process.exitCode = 1;
} else {
  console.log('Diagnóstico completado sin fallos.');
}
