import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validarPassword,
  validarRegistro,
  validarLogin,
  normalizarCorreo,
  esCorreoValido
} from '../src/utils/validacion.js';

test('validarPassword acepta una contraseña que cumple todas las reglas', () => {
  assert.deepEqual(validarPassword('Demo#2026'), []);
});

test('validarPassword rechaza contraseñas incompletas', () => {
  assert.ok(validarPassword('').length > 0);
  assert.ok(validarPassword('corta1!').some((p) => p.includes('8 y 128')));
  assert.ok(validarPassword('sinmayuscula1!').some((p) => p.includes('mayúscula')));
  assert.ok(validarPassword('SINMINUSCULA1!').some((p) => p.includes('minúscula')));
  assert.ok(validarPassword('SinNumero!').some((p) => p.includes('número')));
  assert.ok(validarPassword('SinSimbolo123').some((p) => p.includes('símbolo')));
});

test('validarPassword rechaza más de 72 bytes para bcrypt', () => {
  const larga = `Aa1!${'x'.repeat(70)}`;
  assert.ok(validarPassword(larga).some((p) => p.includes('72 bytes')));
});

test('normalizarCorreo recorta espacios y pasa a minúsculas', () => {
  assert.equal(normalizarCorreo('  Ana@Ejemplo.MX  '), 'ana@ejemplo.mx');
});

test('esCorreoValido acepta correos razonables y rechaza inválidos', () => {
  assert.equal(esCorreoValido('ana@ejemplo.mx'), true);
  assert.equal(esCorreoValido('ana@ejemplo'), false);
  assert.equal(esCorreoValido('ana ejemplo@mx.com'), false);
  assert.equal(esCorreoValido('@ejemplo.mx'), false);
});

test('validarRegistro normaliza los datos y no devuelve errores', () => {
  const { datos, errores } = validarRegistro({
    nombre: '  Ana   María López ',
    correo: ' ANA@EJEMPLO.MX ',
    password: 'Demo#2026'
  });

  assert.deepEqual(errores, {});
  assert.equal(datos.nombre, 'Ana María López');
  assert.equal(datos.correo, 'ana@ejemplo.mx');
});

test('validarRegistro acumula errores por campo', () => {
  const { errores } = validarRegistro({
    nombre: 'A',
    correo: 'no-es-correo',
    password: '123'
  });

  assert.ok(errores.nombre);
  assert.ok(errores.correo);
  assert.ok(errores.password.length >= 3);
});

test('validarLogin exige correo y contraseña', () => {
  const { errores } = validarLogin({ correo: '', password: '' });
  assert.ok(errores.correo);
  assert.ok(errores.password);

  const valido = validarLogin({
    correo: 'ciudadano@technova.mx',
    password: 'Demo#2026'
  });
  assert.deepEqual(valido.errores, {});
});
