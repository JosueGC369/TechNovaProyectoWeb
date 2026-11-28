import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generarToken,
  hashToken,
  esTokenHex,
  expiraEnHoras
} from '../src/utils/tokens.js';

test('generarToken produce 64 caracteres hexadecimales únicos', () => {
  const uno = generarToken();
  const dos = generarToken();

  assert.match(uno, /^[a-f0-9]{64}$/);
  assert.match(dos, /^[a-f0-9]{64}$/);
  assert.notEqual(uno, dos);
});

test('hashToken es determinista y no devuelve el token original', () => {
  const token = generarToken();
  const hash = hashToken(token);

  assert.equal(hash, hashToken(token));
  assert.match(hash, /^[a-f0-9]{64}$/);
  assert.notEqual(hash, token);
});

test('esTokenHex valida forma y tipo', () => {
  assert.equal(esTokenHex(generarToken()), true);
  assert.equal(esTokenHex('ABC'), false);
  assert.equal(esTokenHex('g'.repeat(64)), false);
  assert.equal(esTokenHex(null), false);
});

test('expiraEnHoras devuelve una fecha futura', () => {
  const antes = Date.now();
  const fecha = expiraEnHoras(2).getTime();

  assert.ok(fecha > antes);
  assert.ok(fecha <= antes + 2 * 60 * 60 * 1000 + 1000);
});
