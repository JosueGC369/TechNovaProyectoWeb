import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatearFolio,
  puntosRiesgo,
  parseBooleano,
  esUuidV4,
  validarReporte,
  validarPaginacion,
  validarId,
  validarEstatus,
  validarCancelacion
} from '../src/utils/validacion-reportes.js';
import {
  esMimePermitido,
  firmaValida,
  rutaDeUrl
} from '../src/utils/archivos.js';

const UUID = '5f61698e-f68b-4f2d-99f0-11e1f40fab1f';

const REPORTE_VALIDO = {
  titulo: '  Bache profundo en la esquina ',
  descripcion: 'Hay un bache que pone en riesgo a los peatones de la colonia.',
  id_categoria: '1',
  nivel_riesgo: 'alto',
  latitud: '19.432608',
  longitud: '-99.133209',
  colonia: '  Centro ',
  codigo_postal: '06000',
  direccion_aproximada: ' Av. Juárez 100 '
};

test('formatearFolio produce el formato RMX-000042', () => {
  assert.equal(formatearFolio(42), 'RMX-000042');
  assert.equal(formatearFolio(1), 'RMX-000001');
  assert.equal(formatearFolio(1234567), 'RMX-1234567');
});

test('puntosRiesgo asigna el peso documentado a cada nivel', () => {
  assert.equal(puntosRiesgo('alto'), 25);
  assert.equal(puntosRiesgo('medio'), 10);
  assert.equal(puntosRiesgo('bajo'), 0);
  assert.equal(puntosRiesgo('otro'), 0);
});

test('parseBooleano acepta las formas habituales de multipart', () => {
  assert.equal(parseBooleano('true'), true);
  assert.equal(parseBooleano('1'), true);
  assert.equal(parseBooleano('sí'), true);
  assert.equal(parseBooleano('on'), true);
  assert.equal(parseBooleano(true), true);
  assert.equal(parseBooleano('false'), false);
  assert.equal(parseBooleano('0'), false);
  assert.equal(parseBooleano(undefined), false);
});

test('esUuidV4 acepta un UUID v4 y rechaza otras versiones o formatos', () => {
  assert.equal(esUuidV4(UUID), true);
  assert.equal(
    esUuidV4('5f61698e-f68b-1f2d-99f0-11e1f40fab1f'),
    false
  );
  assert.equal(esUuidV4('RMX-000001'), false);
  assert.equal(esUuidV4(null), false);
});

test('validarReporte normaliza y convierte los campos del formulario', () => {
  const { datos, errores } = validarReporte(REPORTE_VALIDO);

  assert.deepEqual(errores, {});
  assert.equal(datos.titulo, 'Bache profundo en la esquina');
  assert.equal(datos.colonia, 'Centro');
  assert.equal(datos.direccionAproximada, 'Av. Juárez 100');
  assert.equal(datos.idCategoria, 1);
  assert.equal(datos.latitud, 19.432608);
  assert.equal(datos.longitud, -99.133209);
  assert.equal(datos.nivelRiesgo, 'alto');
  assert.equal(datos.forzar, false);
  assert.equal(datos.codigoPostal, '06000');
});

test('validarReporte convierte los campos opcionales vacíos en null', () => {
  const { datos, errores } = validarReporte({
    ...REPORTE_VALIDO,
    colonia: '   ',
    codigo_postal: '',
    direccion_aproximada: ''
  });

  assert.deepEqual(errores, {});
  assert.equal(datos.colonia, null);
  assert.equal(datos.codigoPostal, null);
  assert.equal(datos.direccionAproximada, null);
});

test('validarReporte acumula errores de título, descripción y categoría', () => {
  const { errores } = validarReporte({
    ...REPORTE_VALIDO,
    titulo: 'Cort',
    descripcion: 'Muy corta',
    id_categoria: '0'
  });

  assert.ok(errores.titulo);
  assert.ok(errores.descripcion);
  assert.ok(errores.id_categoria);
});

test('validarReporte rechaza coordenadas fuera de rango y riesgo inválido', () => {
  const { errores } = validarReporte({
    ...REPORTE_VALIDO,
    nivel_riesgo: 'urgentísimo',
    latitud: '91',
    longitud: '200'
  });

  assert.ok(errores.nivel_riesgo);
  assert.ok(errores.latitud);
  assert.ok(errores.longitud);
});

test('validarReporte valida código postal y longitudes máximas', () => {
  const { errores } = validarReporte({
    ...REPORTE_VALIDO,
    codigo_postal: '0600',
    colonia: 'x'.repeat(101),
    direccion_aproximada: 'x'.repeat(256)
  });

  assert.ok(errores.codigo_postal);
  assert.ok(errores.colonia);
  assert.ok(errores.direccion_aproximada);
});

test('validarPaginacion aplica valores por defecto y topes', () => {
  assert.deepEqual(validarPaginacion({}), { page: 1, limit: 10, offset: 0 });
  assert.deepEqual(validarPaginacion({ page: '3', limit: '5' }), {
    page: 3,
    limit: 5,
    offset: 10
  });
  assert.deepEqual(validarPaginacion({ page: '-2', limit: '999' }), {
    page: 1,
    limit: 50,
    offset: 0
  });
});

test('validarId solo acepta enteros positivos escritos con dígitos', () => {
  assert.equal(validarId('7'), 7);
  assert.equal(validarId('0'), null);
  assert.equal(validarId('-1'), null);
  assert.equal(validarId('7.5'), null);
  assert.equal(validarId('abc'), null);
});

test('validarEstatus acepta los estatus del contrato', () => {
  assert.equal(validarEstatus('ABIERTO'), 'abierto');
  assert.equal(validarEstatus('en_proceso'), 'en_proceso');
  assert.equal(validarEstatus('perdido'), null);
});

test('validarCancelacion exige un motivo de 3 a 1000 caracteres', () => {
  assert.ok(validarCancelacion({}).errores.comentario_justificacion);
  assert.ok(
    validarCancelacion({ comentario_justificacion: 'Ya' }).errores
      .comentario_justificacion
  );
  assert.ok(
    validarCancelacion({ comentario_justificacion: 'x'.repeat(1001) }).errores
      .comentario_justificacion
  );

  const valido = validarCancelacion({
    comentario_justificacion: 'El problema ya fue reparado.'
  });
  assert.deepEqual(valido.errores, {});
  assert.equal(valido.datos.comentario, 'El problema ya fue reparado.');
});

test('esMimePermitido solo admite JPG, PNG y WebP', () => {
  assert.equal(esMimePermitido('image/jpeg'), true);
  assert.equal(esMimePermitido('image/png'), true);
  assert.equal(esMimePermitido('image/webp'), true);
  assert.equal(esMimePermitido('application/pdf'), false);
  assert.equal(esMimePermitido('image/gif'), false);
});

test('firmaValida comprueba la firma real del archivo', () => {
  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    Buffer.alloc(8)
  ]);
  const jpeg = Buffer.concat([
    Buffer.from([0xff, 0xd8, 0xff, 0xe0]),
    Buffer.alloc(12)
  ]);
  const webp = Buffer.concat([
    Buffer.from('RIFF'),
    Buffer.alloc(4),
    Buffer.from('WEBP'),
    Buffer.alloc(4)
  ]);

  assert.equal(firmaValida({ mimetype: 'image/png', buffer: png }), true);
  assert.equal(firmaValida({ mimetype: 'image/jpeg', buffer: jpeg }), true);
  assert.equal(firmaValida({ mimetype: 'image/webp', buffer: webp }), true);
  assert.equal(
    firmaValida({ mimetype: 'image/png', buffer: Buffer.from('%PDF-1.4') }),
    false
  );
  assert.equal(firmaValida({ mimetype: 'image/png', buffer: Buffer.alloc(2) }), false);
});

test('rutaDeUrl impide salir de la carpeta de subidas', () => {
  assert.ok(rutaDeUrl('/uploads/reportes/1/foto.png'));
  assert.equal(rutaDeUrl('/uploads/../.env'), null);
  assert.equal(rutaDeUrl('/uploads/reportes/../../server.js'), null);
  assert.equal(rutaDeUrl('https://ejemplo.mx/foto.png'), null);
});
