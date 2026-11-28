import test from 'node:test';
import assert from 'node:assert/strict';
import {
  esTransicionValida,
  TRANSICIONES,
  validarCambioEstatus,
  validarAsignacion,
  validarReclasificacion,
  validarPrioridadManual,
  validarEvidencia,
  validarFiltrosStaff
} from '../src/utils/validacion-reportes.js';
import {
  validarRol,
  validarEstadoCuenta,
  validarFiltrosUsuarios,
  validarPermisos,
  validarTiempoMaximo
} from '../src/utils/validacion-admin.js';
import { PERMISOS_DEFECTO } from '../src/config/permisos.js';

test('la máquina de estados permite las transiciones del flujo', () => {
  assert.equal(esTransicionValida('abierto', 'en_proceso'), true);
  assert.equal(esTransicionValida('en_proceso', 'resuelto'), true);
  assert.equal(esTransicionValida('abierto', 'cancelado'), true);
  assert.equal(esTransicionValida('resuelto', 'en_proceso'), false);
  assert.equal(esTransicionValida('cancelado', 'abierto'), false);
  assert.equal(esTransicionValida('abierto', 'resuelto'), false);
  assert.deepEqual(TRANSICIONES.resuelto, []);
});

test('validarCambioEstatus exige estatus válido y acepta sin comentario', () => {
  const invalido = validarCambioEstatus({ estatus: 'perdido' });
  assert.ok(invalido.errores.estatus);
  assert.equal(invalido.errores.comentario_justificacion, undefined);

  const valido = validarCambioEstatus({ estatus: 'en_proceso' });
  assert.deepEqual(valido.errores, {});
  assert.equal(valido.datos.estatus, 'en_proceso');
  assert.equal(valido.datos.comentario, null);
});

test('validarAsignacion exige cuadrilla y no pide comentario', () => {
  assert.ok(validarAsignacion({}).errores.id_cuadrilla);

  const valido = validarAsignacion({ id_cuadrilla: '2' });
  assert.deepEqual(valido.errores, {});
  assert.equal(valido.datos.idCuadrilla, 2);
});

test('validarReclasificacion y prioridad validan sus rangos', () => {
  const categoria = validarReclasificacion({ id_categoria: '4' });
  assert.deepEqual(categoria.errores, {});
  assert.equal(categoria.datos.idCategoria, 4);

  assert.ok(validarPrioridadManual({ prioridad: '0' }).errores.prioridad);
  assert.ok(validarPrioridadManual({ prioridad: '11' }).errores.prioridad);
  assert.ok(validarPrioridadManual({}).errores.prioridad);

  const prioridad = validarPrioridadManual({ prioridad: '7' });
  assert.deepEqual(prioridad.errores, {});
  assert.equal(prioridad.datos.prioridad, 7);
});

test('validarEvidencia exige tipo y comentario', () => {
  assert.ok(validarEvidencia({}).errores.tipo_evidencia);
  assert.ok(validarEvidencia({ tipo_evidencia: 'cierre' }).errores.comentario_justificacion);

  const valido = validarEvidencia({
    tipo_evidencia: 'cierre',
    comentario_justificacion: 'Trabajo terminado y zona limpia.'
  });
  assert.deepEqual(valido.errores, {});
  assert.equal(valido.datos.tipo, 'cierre');
});

test('validarFiltrosStaff normaliza estatus, riesgo, categoría y orden', () => {
  const valido = validarFiltrosStaff({
    page: '2',
    limit: '10',
    estatus: 'en_proceso',
    nivel_riesgo: 'alto',
    categoria: '3',
    colonia: ' Centro ',
    q: 'RMX-000001',
    orden: 'fecha'
  });

  assert.deepEqual(valido.errores, {});
  assert.equal(valido.datos.page, 2);
  assert.equal(valido.datos.filtros.estatus, 'en_proceso');
  assert.equal(valido.datos.filtros.nivelRiesgo, 'alto');
  assert.equal(valido.datos.filtros.idCategoria, 3);
  assert.equal(valido.datos.filtros.colonia, 'Centro');
  assert.equal(valido.datos.orden, 'fecha');

  const invalido = validarFiltrosStaff({
    estatus: 'perdido',
    nivel_riesgo: 'extremo',
    categoria: 'abc',
    orden: 'aleatorio'
  });
  assert.ok(invalido.errores.estatus);
  assert.ok(invalido.errores.nivel_riesgo);
  assert.ok(invalido.errores.categoria);
  assert.ok(invalido.errores.orden);
});

test('validarRol y validarEstadoCuenta aceptan solo valores conocidos', () => {
  assert.equal(validarRol('ADMIN'), 'admin');
  assert.equal(validarRol('root'), null);
  assert.equal(validarEstadoCuenta('Activo'), 'activo');
  assert.equal(validarEstadoCuenta('borrado'), null);
});

test('validarFiltrosUsuarios normaliza búsqueda, rol y estado', () => {
  const { datos, errores } = validarFiltrosUsuarios({
    q: '  demo  ',
    rol: 'supervisor',
    estado: 'activo',
    page: '1',
    limit: '20'
  });

  assert.deepEqual(errores, {});
  assert.equal(datos.filtros.q, 'demo');
  assert.equal(datos.filtros.rol, 'supervisor');
  assert.equal(datos.filtros.estado, 'activo');
});

test('validarPermisos convierte banderas y rechaza módulos desconocidos', () => {
  const valido = validarPermisos({
    permisos: [
      {
        rol: 'supervisor',
        modulo: 'reportes',
        puede_leer: 1,
        puede_escribir: true,
        puede_ejecutar: false
      }
    ]
  });
  assert.deepEqual(valido.errores, {});
  assert.deepEqual(valido.datos.permisos[0], {
    rol: 'supervisor',
    modulo: 'reportes',
    leer: true,
    escribir: true,
    ejecutar: false
  });

  const invalido = validarPermisos({
    permisos: [{ rol: 'supervisor', modulo: 'inventado' }]
  });
  assert.ok(Object.keys(invalido.errores).length > 0);
});

test('validarTiempoMaximo exige un entero entre 1 y 8760', () => {
  assert.ok(validarTiempoMaximo({ tiempo_max_horas: 0 }).errores.tiempo_max_horas);
  assert.ok(validarTiempoMaximo({ tiempo_max_horas: 8761 }).errores.tiempo_max_horas);
  assert.deepEqual(validarTiempoMaximo({ tiempo_max_horas: '72' }).errores, {});
});

test('la matriz de permisos define 18 filas y el admin conserva todo', () => {
  assert.equal(PERMISOS_DEFECTO.length, 18);

  const admin = PERMISOS_DEFECTO.filter((permiso) => permiso.rol === 'admin');
  assert.equal(admin.length, 6);
  assert.ok(admin.every((permiso) => permiso.leer && permiso.escribir && permiso.ejecutar));

  const ciudadanoReportes = PERMISOS_DEFECTO.find(
    (permiso) => permiso.rol === 'ciudadano' && permiso.modulo === 'reportes'
  );
  assert.ok(ciudadanoReportes);
  assert.equal(ciudadanoReportes.leer, true);

  const ciudadanoUsuarios = PERMISOS_DEFECTO.find(
    (permiso) => permiso.rol === 'ciudadano' && permiso.modulo === 'usuarios'
  );
  assert.equal(ciudadanoUsuarios.leer, false);
});
