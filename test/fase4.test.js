import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validarMapaCalor,
  validarCercanos,
  validarEncuesta
} from '../src/utils/validacion-reportes.js';
import { validarCambioPassword } from '../src/utils/validacion.js';

test('validarMapaCalor normaliza colonia y categoría', () => {
  const valido = validarMapaCalor({ colonia: '  Centro ', categoria: '2' });
  assert.deepEqual(valido.errores, {});
  assert.equal(valido.datos.colonia, 'Centro');
  assert.equal(valido.datos.idCategoria, 2);

  const invalido = validarMapaCalor({ categoria: 'abc', colonia: 'x'.repeat(101) });
  assert.ok(invalido.errores.categoria);
  assert.ok(invalido.errores.colonia);
});

test('validarCercanos exige coordenadas y limita el radio', () => {
  const valido = validarCercanos({
    lat: '19.4326',
    lng: '-99.1332',
    radio_m: '1000'
  });
  assert.deepEqual(valido.errores, {});
  assert.equal(valido.datos.latitud, 19.4326);
  assert.equal(valido.datos.longitud, -99.1332);
  assert.equal(valido.datos.radioM, 1000);

  const invalido = validarCercanos({ lat: '999', lng: '-200', radio_m: '10' });
  assert.ok(invalido.errores.lat);
  assert.ok(invalido.errores.lng);
  assert.ok(invalido.errores.radio_m);
});

test('validarEncuesta exige calificación de 1 a 5 y comentarios acotados', () => {
  const valida = validarEncuesta({
    calificacion: '5',
    comentarios: ' Excelente atención. '
  });
  assert.deepEqual(valida.errores, {});
  assert.equal(valida.datos.calificacion, 5);
  assert.equal(valida.datos.comentarios, 'Excelente atención.');

  assert.ok(validarEncuesta({ calificacion: '0' }).errores.calificacion);
  assert.ok(validarEncuesta({ calificacion: '6' }).errores.calificacion);
  assert.ok(
    validarEncuesta({
      calificacion: 4,
      comentarios: 'x'.repeat(2001)
    }).errores.comentarios
  );
});

test('validarCambioPassword exige actual, nueva válida y distinta', () => {
  const valido = validarCambioPassword({
    password_actual: 'Demo#2026',
    password_nueva: 'Nueva#2026'
  });
  assert.deepEqual(valido.errores, {});
  assert.equal(valido.datos.nueva, 'Nueva#2026');

  assert.ok(
    validarCambioPassword({ password_nueva: 'Nueva#2026' }).errores
      .password_actual
  );
  assert.ok(
    validarCambioPassword({
      password_actual: 'Demo#2026',
      password_nueva: '123'
    }).errores.password_nueva
  );
  assert.ok(
    validarCambioPassword({
      password_actual: 'Demo#2026',
      password_nueva: 'Demo#2026'
    }).errores.password_nueva
  );
});
