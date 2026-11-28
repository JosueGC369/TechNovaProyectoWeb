import assert from 'node:assert/strict';
import { q, cerrarPool } from '../src/config/db.js';

const BASE = process.env.SMOKE_URL ?? 'http://localhost:3000';
const CORREO_PRUEBA = 'humo.fase1@technova.mx';
const PASSWORD_PRUEBA = 'Humo#2026';

let cookie = '';
let pasos = 0;

function ok(mensaje) {
  pasos += 1;
  console.log(`  ✓ ${mensaje}`);
}

function guardarCookie(respuesta) {
  const cookies = respuesta.headers.getSetCookie?.() ?? [];

  for (const valor of cookies) {
    if (valor.startsWith('technova.sid=')) {
      cookie = valor.split(';')[0];
    }
  }
}

async function pedir(ruta, opciones = {}) {
  const { metodo = 'GET', cuerpo: cuerpoEntrada, ...resto } = opciones;
  const cabeceras = { ...(opciones.headers ?? {}) };

  if (cookie) cabeceras.Cookie = cookie;

  let cuerpo = opciones.body;

  if (cuerpoEntrada !== undefined) {
    cabeceras['Content-Type'] = 'application/json';
    cuerpo = JSON.stringify(cuerpoEntrada);
  }

  const respuesta = await fetch(`${BASE}${ruta}`, {
    ...resto,
    method: metodo,
    headers: cabeceras,
    body: cuerpo,
    redirect: opciones.redirect ?? 'manual'
  });

  guardarCookie(respuesta);

  const tipo = respuesta.headers.get('content-type') ?? '';
  const datos = tipo.includes('application/json')
    ? await respuesta.json()
    : await respuesta.text();

  return { respuesta, datos };
}

async function esperarServidor() {
  for (let intento = 1; intento <= 30; intento += 1) {
    try {
      const respuesta = await fetch(`${BASE}/health`);
      if (respuesta.ok) return;
    } catch {
      // El servidor todavía no escucha.
    }
    await new Promise((resolver) => setTimeout(resolver, 500));
  }

  throw new Error(`El servidor no respondió en ${BASE}. Ejecuta npm start.`);
}

async function limpiarUsuario() {
  try {
    await q('DELETE FROM usuarios WHERE correo = ?', [CORREO_PRUEBA]);
  } catch {
    // La limpieza es best-effort.
  }
}

console.log(`\nPrueba de humo de la Fase 1 contra ${BASE}\n`);

try {
  await limpiarUsuario();
  await esperarServidor();

  // 1. Salud y cabeceras de seguridad.
  {
    const { respuesta, datos } = await pedir('/health');
    assert.equal(respuesta.status, 200);
    assert.equal(datos.ok, true);
    assert.equal(datos.data.db, 'up');
    assert.ok(respuesta.headers.get('content-security-policy'));
    assert.equal(respuesta.headers.get('x-powered-by'), null);
    ok('GET /health responde 200 con base disponible y CSP');
  }

  // 2. Sesión ausente.
  {
    const { respuesta, datos } = await pedir('/api/auth/me');
    assert.equal(respuesta.status, 401);
    assert.equal(datos.error.codigo, 'AUTH_REQUIRED');
    ok('GET /api/auth/me sin sesión responde 401 AUTH_REQUIRED');
  }

  // 3. Cuentas demo.
  {
    const { respuesta, datos } = await pedir('/api/auth/demo');

    if (/\.vercel\.app$/i.test(new URL(BASE).hostname)) {
      // En producción el endpoint de cuentas demo está deshabilitado.
      assert.equal(respuesta.status, 404);
      ok('GET /api/auth/demo está deshabilitado en producción');
    } else {
      assert.equal(respuesta.status, 200);
      assert.equal(datos.data.usuarios.length, 3);
      ok('GET /api/auth/demo devuelve las 3 cuentas de prueba');
    }
  }

  // 4. Credenciales incorrectas.
  {
    const { respuesta, datos } = await pedir('/api/auth/login', {
      metodo: 'POST',
      cuerpo: {
        correo: 'ciudadano@technova.mx',
        password: 'NoEsLaCorrecta#1'
      }
    });
    assert.equal(respuesta.status, 401);
    assert.equal(datos.error.codigo, 'INVALID_CREDENTIALS');
    ok('POST /api/auth/login con contraseña incorrecta responde 401');
  }

  // 5. Login correcto y cookie HttpOnly.
  {
    const { respuesta, datos } = await pedir('/api/auth/login', {
      metodo: 'POST',
      cuerpo: {
        correo: 'ciudadano@technova.mx',
        password: 'Demo#2026'
      }
    });
    assert.equal(respuesta.status, 200);
    assert.equal(datos.data.usuario.rol, 'ciudadano');

    const cookies = respuesta.headers.getSetCookie?.() ?? [];
    assert.ok(cookies.some((c) => c.startsWith('technova.sid=')));
    assert.ok(cookies.some((c) => /HttpOnly/i.test(c)));
    assert.ok(cookies.some((c) => /SameSite=Lax/i.test(c)));
    ok('POST /api/auth/login crea sesión con cookie HttpOnly y SameSite=Lax');
  }

  // 6. Sesión activa.
  {
    const { respuesta, datos } = await pedir('/api/auth/me');
    assert.equal(respuesta.status, 200);
    assert.equal(datos.data.usuario.correo, 'ciudadano@technova.mx');
    ok('GET /api/auth/me con sesión devuelve el usuario autenticado');
  }

  // 7. Página privada con sesión.
  {
    const { respuesta, datos } = await pedir('/app.html');
    assert.equal(respuesta.status, 200);
    assert.match(String(datos), /Resumen/);
    ok('GET /app.html con sesión sirve el panel privado');
  }

  // 8. Página anónima con sesión.
  {
    const { respuesta } = await pedir('/login.html');
    assert.equal(respuesta.status, 302);
    assert.equal(respuesta.headers.get('location'), '/app.html');
    ok('GET /login.html con sesión redirige a /app.html');
  }

  // 9. Cerrar sesión.
  {
    const { respuesta } = await pedir('/api/auth/logout', { metodo: 'POST' });
    assert.equal(respuesta.status, 204);
    cookie = '';
    ok('POST /api/auth/logout destruye la sesión y responde 204');
  }

  // 10. Página privada sin sesión.
  {
    const { respuesta } = await pedir('/app.html');
    assert.equal(respuesta.status, 302);
    assert.match(respuesta.headers.get('location') ?? '', /^\/login\.html\?next=/);
    ok('GET /app.html sin sesión redirige a login con next');
  }

  // 11. Página anónima sin sesión.
  {
    const { respuesta, datos } = await pedir('/login.html');
    assert.equal(respuesta.status, 200);
    assert.match(String(datos), /Inicia sesión/);
    ok('GET /login.html sin sesión sirve el formulario');
  }

  // 12. Registro con validación.
  {
    const { respuesta, datos } = await pedir('/api/auth/registro', {
      metodo: 'POST',
      cuerpo: { nombre: 'A', correo: 'mal-correo', password: '123' }
    });
    assert.equal(respuesta.status, 400);
    assert.equal(datos.error.codigo, 'VALIDATION_ERROR');
    assert.ok(datos.error.detalles.nombre);
    assert.ok(datos.error.detalles.correo);
    assert.ok(datos.error.detalles.password);
    ok('POST /api/auth/registro inválido devuelve 400 con detalles por campo');
  }

  // 13. Registro correcto.
  {
    const { respuesta, datos } = await pedir('/api/auth/registro', {
      metodo: 'POST',
      cuerpo: {
        nombre: 'Prueba de Humo',
        correo: CORREO_PRUEBA,
        password: PASSWORD_PRUEBA
      }
    });
    assert.equal(respuesta.status, 201);
    assert.equal(datos.ok, true);
    assert.match(datos.data.mensaje, /Cuenta creada|Registro recibido/);
    ok('POST /api/auth/registro crea la cuenta de prueba');
  }

  // 14. Login de la cuenta nueva.
  {
    const { respuesta, datos } = await pedir('/api/auth/login', {
      metodo: 'POST',
      cuerpo: { correo: CORREO_PRUEBA, password: PASSWORD_PRUEBA }
    });
    assert.equal(respuesta.status, 200);
    assert.equal(datos.data.usuario.correo, CORREO_PRUEBA);
    ok('La cuenta recién creada puede iniciar sesión');
  }

  // 15. Ruta API inexistente.
  {
    const { respuesta, datos } = await pedir('/api/no-existe');
    assert.equal(respuesta.status, 404);
    assert.equal(datos.error.codigo, 'ROUTE_NOT_FOUND');
    ok('GET /api/no-existe responde 404 JSON ROUTE_NOT_FOUND');
  }

  // 16. Página inexistente.
  {
    const { respuesta, datos } = await pedir('/pagina-que-no-existe');
    assert.equal(respuesta.status, 404);
    assert.match(respuesta.headers.get('content-type') ?? '', /text\/html/);
    assert.match(String(datos), /No encontramos esta página/);
    ok('GET /pagina-que-no-existe responde 404 HTML en español');
  }

  console.log(`\nPrueba de humo completada: ${pasos} verificaciones.\n`);
} finally {
  await limpiarUsuario();
  await cerrarPool();
}
