import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import { q, cerrarPool } from '../src/config/db.js';
import * as Usuarios from '../src/models/usuarios.model.js';
import * as Tokens from '../src/models/tokens.model.js';
import { generarToken, hashToken, expiraEnHoras } from '../src/utils/tokens.js';

const BASE = process.env.SMOKE_URL ?? 'http://localhost:3000';
const PASSWORD_INICIAL = 'Inicial#2026';

const CORREO_VERIFICACION = 'verificacion.humo@technova.mx';

let pasos = 0;

function ok(mensaje) {
  pasos += 1;
  console.log(`  ✓ ${mensaje}`);
}

async function pedir(ruta, { metodo = 'GET', cuerpo } = {}) {
  const cabeceras = {};

  if (cuerpo !== undefined) cabeceras['Content-Type'] = 'application/json';

  const respuesta = await fetch(`${BASE}${ruta}`, {
    method: metodo,
    headers: cabeceras,
    body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo)
  });

  const tipo = respuesta.headers.get('content-type') ?? '';
  const datos = tipo.includes('application/json')
    ? await respuesta.json()
    : await respuesta.text();

  return { respuesta, datos };
}

async function limpiar() {
  try {
    await q('DELETE FROM usuarios WHERE correo = ?', [CORREO_VERIFICACION]);
  } catch {
    // Limpieza best-effort.
  }
}

console.log(`\nFlujos de verificación de correo contra ${BASE}\n`);

try {
  await limpiar();

  const hash = await bcrypt.hash(PASSWORD_INICIAL, 10);

  const creadoVerificacion = await Usuarios.crear({
    nombre: 'Verificación Humo',
    correo: CORREO_VERIFICACION,
    hash,
    estado: 'pendiente',
    verificado: false
  });
  const idVerificacion = creadoVerificacion.insertId;

  {
    const { respuesta, datos } = await pedir('/api/auth/login', {
      metodo: 'POST',
      cuerpo: { correo: CORREO_VERIFICACION, password: PASSWORD_INICIAL }
    });
    assert.equal(respuesta.status, 403);
    assert.equal(datos.error.codigo, 'ACCOUNT_NOT_ACTIVE');
    ok('Una cuenta pendiente no puede iniciar sesión');
  }

  const tokenVerificacion = generarToken();

  await Tokens.crear({
    idUsuario: idVerificacion,
    tipo: 'verificacion',
    tokenHash: hashToken(tokenVerificacion),
    expira: expiraEnHoras(24)
  });

  {
    const { respuesta, datos } = await pedir('/api/auth/verificar-correo', {
      metodo: 'POST',
      cuerpo: { token: tokenVerificacion }
    });
    assert.equal(respuesta.status, 200);
    assert.equal(datos.ok, true);

    const usuario = await Usuarios.buscarPorId(idVerificacion);
    assert.equal(usuario.estado, 'activo');
    assert.equal(usuario.correo_verificado, 1);
    ok('POST /api/auth/verificar-correo activa la cuenta y marca el correo');
  }

  {
    const { respuesta, datos } = await pedir('/api/auth/login', {
      metodo: 'POST',
      cuerpo: { correo: CORREO_VERIFICACION, password: PASSWORD_INICIAL }
    });
    assert.equal(respuesta.status, 200);
    assert.equal(datos.data.usuario.correo, CORREO_VERIFICACION);
    ok('La cuenta verificada ya puede iniciar sesión');
  }

  {
    const { respuesta, datos } = await pedir('/api/auth/verificar-correo', {
      metodo: 'POST',
      cuerpo: { token: tokenVerificacion }
    });
    assert.equal(respuesta.status, 400);
    assert.equal(datos.error.codigo, 'INVALID_OR_EXPIRED_TOKEN');
    ok('El token de verificación no se puede reutilizar');
  }

  {
    const { respuesta, datos } = await pedir('/api/auth/reenviar-verificacion', {
      metodo: 'POST',
      cuerpo: { correo: CORREO_VERIFICACION }
    });
    assert.equal(respuesta.status, 202);
    assert.equal(datos.ok, true);
    ok('POST /api/auth/reenviar-verificacion responde 202 sin revelar cuentas');
  }

  console.log(`\nFlujos completados: ${pasos} verificaciones.\n`);
} finally {
  await limpiar();
  await cerrarPool();
}
