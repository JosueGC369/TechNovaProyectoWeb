import assert from 'node:assert/strict';
import { q, cerrarPool } from '../src/config/db.js';
import { eliminarCarpetaReporte } from '../src/utils/archivos.js';

const BASE = process.env.SMOKE_URL ?? 'http://localhost:3000';
const MARCA = Date.now();
const CORREO = `humo.fase3.${MARCA}@technova.mx`;
const PASSWORD = 'Humo#2026';

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9Z0ZkAAAAASUVORK5CYII=',
  'base64'
);

const sesiones = new Map();
let actual = '';
let cookie = '';
let pasos = 0;

function ok(mensaje) {
  pasos += 1;
  console.log(`  ✓ ${mensaje}`);
}

function guardarCookie(respuesta) {
  for (const valor of respuesta.headers.getSetCookie?.() ?? []) {
    if (valor.startsWith('technova.sid=')) {
      cookie = valor.split(';')[0];
    }
  }

  if (actual) sesiones.set(actual, cookie);
}

function usar(correo) {
  actual = correo;
  cookie = sesiones.get(correo) ?? '';
}

async function pedir(ruta, opciones = {}) {
  const { metodo = 'GET', cuerpo, ...resto } = opciones;
  const cabeceras = { ...(opciones.headers ?? {}) };
  let cuerpoEnviado = cuerpo;

  if (cookie) cabeceras.Cookie = cookie;

  if (cuerpo !== undefined && !(cuerpo instanceof FormData)) {
    cabeceras['Content-Type'] = 'application/json';
    cuerpoEnviado = JSON.stringify(cuerpo);
  }

  const respuesta = await fetch(`${BASE}${ruta}`, {
    ...resto,
    method: metodo,
    headers: cabeceras,
    body: cuerpoEnviado,
    redirect: 'manual'
  });

  guardarCookie(respuesta);

  const tipo = respuesta.headers.get('content-type') ?? '';
  const datos = tipo.includes('application/json')
    ? await respuesta.json()
    : await respuesta.text();

  return { respuesta, datos };
}

async function login(correo, password = 'Demo#2026') {
  usar(correo);
  return pedir('/api/auth/login', {
    metodo: 'POST',
    cuerpo: { correo, password }
  });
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

async function limpiar() {
  try {
    const reportes = await q(
      `SELECT r.id
       FROM reportes r
       JOIN usuarios u ON u.id = r.id_ciudadano
       WHERE u.correo LIKE 'humo.fase3.%@technova.mx'`
    );

    for (const reporte of reportes) {
      await eliminarCarpetaReporte(reporte.id);
    }

    await q(
      `DELETE FROM reportes
       WHERE id_ciudadano IN (
         SELECT id FROM usuarios WHERE correo LIKE 'humo.fase3.%@technova.mx'
       )`
    );
    await q("DELETE FROM usuarios WHERE correo LIKE 'humo.fase3.%@technova.mx'");
  } catch {
    // La limpieza es best-effort.
  }
}

function formaReporte(categoriaId, extra = {}) {
  return {
    titulo: 'Reporte de humo de la Fase 3',
    descripcion:
      'Descripción suficientemente larga para validar la operación completa del staff.',
    id_categoria: categoriaId,
    nivel_riesgo: 'alto',
    latitud: 19.81,
    longitud: -99.51,
    colonia: 'Colonia de operación',
    codigo_postal: '06000',
    direccion_aproximada: 'Calle de operación 456',
    forzar: true,
    ...extra
  };
}

console.log(`\nPrueba de humo de la Fase 3 contra ${BASE}\n`);

try {
  await limpiar();
  await esperarServidor();

  let categorias = [];
  let idReporte = null;
  let folio = null;
  let idReporteDos = null;
  let idCuadrilla = null;

  // 1. Preparación: ciudadano y reporte.
  {
    await pedir('/api/auth/registro', {
      metodo: 'POST',
      cuerpo: { nombre: 'Humo Fase Tres', correo: CORREO, password: PASSWORD }
    });
    const acceso = await login(CORREO, PASSWORD);
    assert.equal(acceso.respuesta.status, 200);

    const cats = await pedir('/api/categorias');
    categorias = cats.datos.data.categorias;

    const creado = await pedir('/api/reportes', {
      metodo: 'POST',
      cuerpo: formaReporte(categorias.find((c) => c.nombre === 'Bache').id)
    });

    assert.equal(creado.respuesta.status, 201);
    idReporte = creado.datos.data.id;
    folio = creado.datos.data.folio;
    ok(`Se preparó el ciudadano y el reporte ${folio}`);
  }

  // 2. Bandeja del supervisor.
  {
    await login('supervisor@technova.mx');
    const bandeja = await pedir(
      `/api/reportes?q=${encodeURIComponent(folio)}&limit=10`
    );

    assert.equal(bandeja.respuesta.status, 200);
    assert.equal(bandeja.datos.meta.total, 1);
    assert.equal(bandeja.datos.data.reportes[0].id, idReporte);
    assert.equal(bandeja.datos.data.reportes[0].estatus, 'abierto');
    ok('GET /api/reportes lista el reporte con búsqueda por folio');
  }

  // 3. Cuadrillas y asignación.
  {
    const cuadrillas = await pedir('/api/cuadrillas');
    assert.equal(cuadrillas.respuesta.status, 200);
    idCuadrilla = cuadrillas.datos.data.cuadrillas[0].id;

    const asignado = await pedir(`/api/reportes/${idReporte}/asignar`, {
      metodo: 'PATCH',
      cuerpo: {
        id_cuadrilla: idCuadrilla,
        comentario_justificacion: 'Se asigna por cercanía y especialidad.'
      }
    });
    assert.equal(asignado.respuesta.status, 200);

    const detalle = await pedir(`/api/reportes/${idReporte}`);
    assert.equal(detalle.datos.data.reporte.id_cuadrilla, idCuadrilla);
    assert.ok(detalle.datos.data.reporte.cuadrilla);
    assert.ok(
      detalle.datos.data.reporte.historial.some(
        (item) => item.accion === 'asignacion'
      )
    );
    ok('PATCH /api/reportes/:id/asignar asigna cuadrilla e historial');
  }

  // 4. Cambio de estatus y evidencia obligatoria.
  {
    const enProceso = await pedir(`/api/reportes/${idReporte}/estatus`, {
      metodo: 'PATCH',
      cuerpo: {
        estatus: 'en_proceso',
        comentario_justificacion: 'La cuadrilla inicia la revisión.'
      }
    });
    assert.equal(enProceso.respuesta.status, 200);

    const sinEvidencia = await pedir(`/api/reportes/${idReporte}/estatus`, {
      metodo: 'PATCH',
      cuerpo: {
        estatus: 'resuelto',
        comentario_justificacion: 'Intento de cierre sin evidencia.'
      }
    });
    assert.equal(sinEvidencia.respuesta.status, 409);
    assert.equal(sinEvidencia.datos.error.codigo, 'EVIDENCE_REQUIRED');
    ok('El estatus avanza y Resuelto exige evidencia de cierre');
  }

  // 5. Evidencia de cierre y resolución.
  {
    const forma = new FormData();
    forma.append('tipo_evidencia', 'cierre');
    forma.append(
      'comentario_justificacion',
      'Trabajo terminado y zona limpia.'
    );
    forma.append('fotos', new Blob([PNG], { type: 'image/png' }), 'cierre.png');

    const evidencia = await pedir(
      `/api/reportes/${idReporte}/evidencias`,
      { metodo: 'POST', cuerpo: forma }
    );
    assert.equal(evidencia.respuesta.status, 201);
    assert.equal(evidencia.datos.data.cantidad, 1);

    const resuelto = await pedir(`/api/reportes/${idReporte}/estatus`, {
      metodo: 'PATCH',
      cuerpo: {
        estatus: 'resuelto',
        comentario_justificacion: 'Trabajo terminado y verificado.'
      }
    });
    assert.equal(resuelto.respuesta.status, 200);

    const detalle = await pedir(`/api/reportes/${idReporte}`);
    const reporte = detalle.datos.data.reporte;
    assert.equal(reporte.estatus, 'resuelto');
    assert.ok(reporte.fecha_cierre);
    assert.ok(reporte.evidencias.some((item) => item.tipo === 'cierre'));

    const cerrado = await pedir(`/api/reportes/${idReporte}/estatus`, {
      metodo: 'PATCH',
      cuerpo: {
        estatus: 'cancelado',
        comentario_justificacion: 'Intento sobre un reporte cerrado.'
      }
    });
    assert.equal(cerrado.respuesta.status, 409);
    assert.equal(cerrado.datos.error.codigo, 'REPORT_CLOSED');
    ok('La evidencia de cierre se registra y el reporte pasa a Resuelto');
  }

  // 6. Reclasificación y prioridad manual en un segundo reporte.
  {
    usar(CORREO);
    const creado = await pedir('/api/reportes', {
      metodo: 'POST',
      cuerpo: formaReporte(categorias.find((c) => c.nombre === 'Bache').id, {
        titulo: 'Reporte para reclasificación',
        latitud: 19.82,
        longitud: -99.52
      })
    });
    assert.equal(creado.respuesta.status, 201);
    idReporteDos = creado.datos.data.id;

    await login('supervisor@technova.mx');
    const nuevaCategoria = categorias.find((c) => c.nombre === 'Luminaria');

    const reclasificado = await pedir(
      `/api/reportes/${idReporteDos}/categoria`,
      {
        metodo: 'PATCH',
        cuerpo: {
          id_categoria: nuevaCategoria.id,
          comentario_justificacion: 'El problema corresponde a alumbrado.'
        }
      }
    );
    assert.equal(reclasificado.respuesta.status, 200);

    const prioridad = await pedir(
      `/api/reportes/${idReporteDos}/prioridad`,
      {
        metodo: 'PATCH',
        cuerpo: {
          prioridad: 8
        }
      }
    );
    assert.equal(prioridad.respuesta.status, 200);

    const detalle = await pedir(`/api/reportes/${idReporteDos}`);
    assert.equal(detalle.datos.data.reporte.categoria, 'Luminaria');
    assert.equal(detalle.datos.data.reporte.prioridad, 8);

    const invalida = await pedir(
      `/api/reportes/${idReporteDos}/prioridad`,
      {
        metodo: 'PATCH',
        cuerpo: {
          prioridad: 11
        }
      }
    );
    assert.equal(invalida.respuesta.status, 400);
    ok('Reclasificación y prioridad manual actualizan el detalle');
  }

  // 7. Notificaciones del ciudadano.
  {
    usar(CORREO);
    let notificaciones = await pedir('/api/notificaciones');

    assert.equal(notificaciones.respuesta.status, 200);
    assert.ok(notificaciones.datos.data.no_leidas >= 3);

    const primera = notificaciones.datos.data.notificaciones.find(
      (item) => !item.leida
    );
    assert.ok(primera);

    const leida = await pedir(
      `/api/notificaciones/${primera.id}/leida`,
      { metodo: 'PATCH' }
    );
    assert.equal(leida.respuesta.status, 204);

    const todas = await pedir('/api/notificaciones/leidas', {
      metodo: 'PATCH'
    });
    assert.equal(todas.respuesta.status, 204);

    notificaciones = await pedir('/api/notificaciones');
    assert.equal(notificaciones.datos.data.no_leidas, 0);
    ok('Las notificaciones se listan, marcan una y marcan todas');
  }

  // 8. Acceso ajeno al detalle.
  {
    await login('ciudadano@technova.mx');
    const ajeno = await pedir(`/api/reportes/${idReporte}`);
    assert.equal(ajeno.respuesta.status, 403);
    ok('Un ciudadano distinto no puede ver el detalle de otro');
  }

  // 9. Administración de usuarios.
  {
    await login('admin@technova.mx');

    const usuarios = await pedir(
      `/api/admin/usuarios?q=${encodeURIComponent(CORREO)}`
    );
    assert.equal(usuarios.respuesta.status, 200);
    assert.equal(usuarios.datos.meta.total, 1);
    const idUsuario = usuarios.datos.data.usuarios[0].id;

    const propio = await pedir('/api/auth/me');
    const idAdmin = propio.datos.data.usuario.id;

    const autoRol = await pedir(`/api/admin/usuarios/${idAdmin}/rol`, {
      metodo: 'PATCH',
      cuerpo: { rol: 'ciudadano' }
    });
    assert.equal(autoRol.respuesta.status, 409);

    const ascenso = await pedir(`/api/admin/usuarios/${idUsuario}/rol`, {
      metodo: 'PATCH',
      cuerpo: { rol: 'supervisor' }
    });
    assert.equal(ascenso.respuesta.status, 200);

    usar(CORREO);
    const me = await pedir('/api/auth/me');
    assert.equal(me.datos.data.usuario.rol, 'supervisor');

    const bandeja = await pedir('/api/reportes?limit=1');
    assert.equal(bandeja.respuesta.status, 200);

    await login('admin@technova.mx');
    const descenso = await pedir(`/api/admin/usuarios/${idUsuario}/rol`, {
      metodo: 'PATCH',
      cuerpo: { rol: 'ciudadano' }
    });
    assert.equal(descenso.respuesta.status, 200);

    usar(CORREO);
    const sinStaff = await pedir('/api/reportes?limit=1');
    assert.equal(sinStaff.respuesta.status, 403);
    ok('Cambiar rol surte efecto en la siguiente petición y protege la bandeja');
  }

  // 10. Suspensión y reactivación.
  {
    await login('admin@technova.mx');
    const usuarios = await pedir(
      `/api/admin/usuarios?q=${encodeURIComponent(CORREO)}`
    );
    const idUsuario = usuarios.datos.data.usuarios[0].id;

    const suspender = await pedir(
      `/api/admin/usuarios/${idUsuario}/estado`,
      {
        metodo: 'PATCH',
        cuerpo: { estado: 'suspendido' }
      }
    );
    assert.equal(suspender.respuesta.status, 200);

    usar(CORREO);
    const bloqueado = await pedir('/api/auth/me');
    assert.equal(bloqueado.respuesta.status, 401);

    const loginBloqueado = await login(CORREO, PASSWORD);
    assert.equal(loginBloqueado.respuesta.status, 403);
    assert.equal(loginBloqueado.datos.error.codigo, 'ACCOUNT_NOT_ACTIVE');

    await login('admin@technova.mx');
    const reactivar = await pedir(
      `/api/admin/usuarios/${idUsuario}/estado`,
      {
        metodo: 'PATCH',
        cuerpo: { estado: 'activo' }
      }
    );
    assert.equal(reactivar.respuesta.status, 200);

    const acceso = await login(CORREO, PASSWORD);
    assert.equal(acceso.respuesta.status, 200);
    ok('Suspender invalida la sesión y bloquea el login; reactivar lo restaura');
  }

  // 11. Métricas, encuestas y permisos.
  {
    const permisoSupervisor = await (async () => {
      await login('supervisor@technova.mx');
      return pedir('/api/admin/permisos');
    })();
    assert.equal(permisoSupervisor.respuesta.status, 403);

    const metricasSupervisor = await pedir('/api/admin/metricas');
    assert.equal(metricasSupervisor.respuesta.status, 200);
    assert.ok(metricasSupervisor.datos.data.total >= 5);

    await login('admin@technova.mx');
    const encuestas = await pedir('/api/admin/encuestas/metricas');
    assert.equal(encuestas.respuesta.status, 200);
    assert.ok(encuestas.datos.data.total >= 2);

    const permisos = await pedir('/api/admin/permisos');
    assert.equal(permisos.respuesta.status, 200);
    assert.equal(permisos.datos.data.permisos.length, 18);

    const invalido = await pedir('/api/admin/permisos', {
      metodo: 'PUT',
      cuerpo: { permisos: [{ rol: 'supervisor', modulo: 'inventado' }] }
    });
    assert.equal(invalido.respuesta.status, 400);
    ok('Métricas, encuestas y matriz de permisos responden según el rol');
  }

  // 12. Categorías editables solo por admin.
  {
    const categoriasResp = await pedir('/api/categorias');
    const bache = categoriasResp.datos.data.categorias.find(
      (categoria) => categoria.nombre === 'Bache'
    );

    const original = bache.tiempo_max_horas;

    try {
      const editar = await pedir(`/api/categorias/${bache.id}`, {
        metodo: 'PUT',
        cuerpo: { tiempo_max_horas: original + 1 }
      });
      assert.equal(editar.respuesta.status, 200);

      await login('supervisor@technova.mx');
      const denegado = await pedir(`/api/categorias/${bache.id}`, {
        metodo: 'PUT',
        cuerpo: { tiempo_max_horas: original }
      });
      assert.equal(denegado.respuesta.status, 403);
    } finally {
      await login('admin@technova.mx');
      await pedir(`/api/categorias/${bache.id}`, {
        metodo: 'PUT',
        cuerpo: { tiempo_max_horas: original }
      });
    }
    ok('Solo el admin actualiza tiempos de categoría');
  }

  // 13. Matriz de permisos aplicada a la bandeja.
  {
    await login('admin@technova.mx');
    const permisosResp = await pedir('/api/admin/permisos');
    const originales = permisosResp.datos.data.permisos;

    const modificados = originales.map((permiso) =>
      permiso.rol === 'supervisor' && permiso.modulo === 'reportes'
        ? { ...permiso, puede_escribir: false }
        : permiso
    );

    try {
      const guardar = await pedir('/api/admin/permisos', {
        metodo: 'PUT',
        cuerpo: { permisos: modificados }
      });
      assert.equal(guardar.respuesta.status, 200);

      await login('supervisor@technova.mx');
      const denegado = await pedir(`/api/reportes/${idReporteDos}/estatus`, {
        metodo: 'PATCH',
        cuerpo: {
          estatus: 'cancelado',
          comentario_justificacion: 'Intento sin permiso de escritura.'
        }
      });
      assert.equal(denegado.respuesta.status, 403);
    } finally {
      await login('admin@technova.mx');
      await pedir('/api/admin/permisos', {
        metodo: 'PUT',
        cuerpo: { permisos: originales }
      });
    }
    ok('Quitar reportes.escribir bloquea la operación del supervisor');
  }

  // 14. Páginas del staff.
  {
    await login('supervisor@technova.mx');
    const bandeja = await pedir('/admin.html');
    assert.equal(bandeja.respuesta.status, 200);
    assert.match(String(bandeja.datos), /Bandeja operativa/);

    const usuarios = await pedir('/admin-usuarios.html');
    assert.equal(usuarios.respuesta.status, 302);
    assert.match(usuarios.respuesta.headers.get('location') ?? '', /admin\.html/);

    const panelCiudadano = await pedir('/app.html');
    assert.equal(panelCiudadano.respuesta.status, 302);
    assert.match(panelCiudadano.respuesta.headers.get('location') ?? '', /admin\.html/);

    await login('admin@technova.mx');
    const adminUsuarios = await pedir('/admin-usuarios.html');
    assert.equal(adminUsuarios.respuesta.status, 200);
    assert.match(String(adminUsuarios.datos), /Cuentas de la plataforma/);

    const notificaciones = await pedir('/notificaciones.html');
    assert.equal(notificaciones.respuesta.status, 200);
    assert.match(String(notificaciones.datos), /Tus avisos/);
    ok('Las páginas del staff respetan el rol y se sirven con sesión');
  }

  console.log(`\nPrueba de humo completada: ${pasos} verificaciones.\n`);
} finally {
  await limpiar();
  await cerrarPool();
}
