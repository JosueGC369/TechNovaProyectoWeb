import assert from 'node:assert/strict';
import { q, cerrarPool } from '../src/config/db.js';
import { eliminarCarpetaReporte } from '../src/utils/archivos.js';

const BASE = process.env.SMOKE_URL ?? 'http://localhost:3000';
const MARCA = Date.now();
const CORREO = `humo.fase4.${MARCA}@technova.mx`;
const PASSWORD = 'Humo#2026';
const PASSWORD_NUEVA = 'Nueva#2026';

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9Z0ZkAAAAASUVORK5CYII=',
  'base64'
);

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
  cookie = '';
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
       WHERE u.correo LIKE 'humo.fase4.%@technova.mx'`
    );

    for (const reporte of reportes) {
      await eliminarCarpetaReporte(reporte.id);
    }

    await q(
      `DELETE FROM reportes
       WHERE id_ciudadano IN (
         SELECT id FROM usuarios WHERE correo LIKE 'humo.fase4.%@technova.mx'
       )`
    );
    await q("DELETE FROM usuarios WHERE correo LIKE 'humo.fase4.%@technova.mx'");
  } catch {
    // La limpieza es best-effort.
  }
}

console.log(`\nPrueba de humo de la Fase 4 contra ${BASE}\n`);

try {
  await limpiar();
  await esperarServidor();

  let idReporte = null;
  let folio = null;
  let categorias = [];

  // 1. Estadísticas públicas.
  {
    const { respuesta, datos } = await pedir('/api/publico/estadisticas');
    assert.equal(respuesta.status, 200);
    assert.ok(datos.data.total_reportes >= 8);
    assert.ok(datos.data.resueltos >= 2);
    assert.ok(datos.data.colonias_atendidas >= 3);
    ok('GET /api/publico/estadisticas devuelve totales agregados');
  }

  // 2. Mapa de calor agregado.
  {
    const { respuesta, datos } = await pedir('/api/publico/mapa-calor');
    assert.equal(respuesta.status, 200);
    assert.ok(datos.data.celdas.length >= 1);

    for (const celda of datos.data.celdas) {
      assert.equal(typeof celda.lat, 'number');
      assert.equal(typeof celda.lng, 'number');
      assert.ok(celda.peso >= 1);
      assert.equal(celda.id, undefined);
    }

    const filtrado = await pedir('/api/publico/mapa-calor?colonia=Centro');
    assert.equal(filtrado.respuesta.status, 200);
    ok('GET /api/publico/mapa-calor devuelve celdas sin reportes individuales');
  }

  // 3. Reportes cercanos.
  {
    const { respuesta, datos } = await pedir(
      '/api/reportes/cercanos?lat=19.4326&lng=-99.1332&radio_m=1000'
    );
    assert.equal(respuesta.status, 200);
    assert.ok(datos.data.reportes.length >= 1);

    const cercano = datos.data.reportes[0];
    assert.equal(cercano.latitud, undefined);
    assert.equal(cercano.longitud, undefined);
    assert.equal(cercano.direccion_aproximada, undefined);
    assert.equal(typeof cercano.distancia_m, 'number');

    const invalido = await pedir('/api/reportes/cercanos?lat=999&lng=0');
    assert.equal(invalido.respuesta.status, 400);
    ok('GET /api/reportes/cercanos responde sin coordenadas exactas y valida el radio');
  }

  // 4. Preparación de un reporte resuelto sin encuesta.
  {
    await pedir('/api/auth/registro', {
      metodo: 'POST',
      cuerpo: { nombre: 'Humo Fase Cuatro', correo: CORREO, password: PASSWORD }
    });

    const acceso = await login(CORREO, PASSWORD);
    assert.equal(acceso.respuesta.status, 200);

    const cats = await pedir('/api/categorias');
    categorias = cats.datos.data.categorias;
    const categoria = categorias.find((item) => item.nombre === 'Bache');

    const creado = await pedir('/api/reportes', {
      metodo: 'POST',
      cuerpo: {
        titulo: 'Reporte para encuesta de la Fase 4',
        descripcion:
          'Descripción suficientemente larga para probar la encuesta de satisfacción.',
        id_categoria: categoria.id,
        nivel_riesgo: 'medio',
        latitud: 19.91,
        longitud: -99.61,
        colonia: 'Colonia de encuesta',
        codigo_postal: '06000',
        forzar: true
      }
    });
    assert.equal(creado.respuesta.status, 201);
    idReporte = creado.datos.data.id;
    folio = creado.datos.data.folio;

    await login('supervisor@technova.mx');
    const cuadrillas = await pedir('/api/cuadrillas');
    const asignado = await pedir(`/api/reportes/${idReporte}/asignar`, {
      metodo: 'PATCH',
      cuerpo: {
        id_cuadrilla: cuadrillas.datos.data.cuadrillas[0].id,
        comentario_justificacion: 'Se asigna para probar el cierre.'
      }
    });
    assert.equal(asignado.respuesta.status, 200);

    const enProceso = await pedir(`/api/reportes/${idReporte}/estatus`, {
      metodo: 'PATCH',
      cuerpo: {
        estatus: 'en_proceso',
        comentario_justificacion: 'La cuadrilla inicia la revisión.'
      }
    });
    assert.equal(enProceso.respuesta.status, 200);

    const forma = new FormData();
    forma.append('tipo_evidencia', 'cierre');
    forma.append('comentario_justificacion', 'Trabajo terminado.');
    forma.append('fotos', new Blob([PNG], { type: 'image/png' }), 'cierre.png');
    const evidencia = await pedir(
      `/api/reportes/${idReporte}/evidencias`,
      { metodo: 'POST', cuerpo: forma }
    );
    assert.equal(evidencia.respuesta.status, 201);

    const resuelto = await pedir(`/api/reportes/${idReporte}/estatus`, {
      metodo: 'PATCH',
      cuerpo: {
        estatus: 'resuelto',
        comentario_justificacion: 'Trabajo terminado y verificado.'
      }
    });
    assert.equal(resuelto.respuesta.status, 200);
    ok(`Se preparó el reporte resuelto ${folio} para la encuesta`);
  }

  // 5. Encuesta de satisfacción.
  {
    await login(CORREO, PASSWORD);

    const invalida = await pedir(`/api/reportes/${idReporte}/encuesta`, {
      metodo: 'POST',
      cuerpo: { calificacion: 6 }
    });
    assert.equal(invalida.respuesta.status, 400);

    const encuesta = await pedir(`/api/reportes/${idReporte}/encuesta`, {
      metodo: 'POST',
      cuerpo: {
        calificacion: 5,
        comentarios: 'La cuadrilla llegó rápido y dejó limpia la zona.'
      }
    });
    assert.equal(encuesta.respuesta.status, 201);

    const repetida = await pedir(`/api/reportes/${idReporte}/encuesta`, {
      metodo: 'POST',
      cuerpo: { calificacion: 4 }
    });
    assert.equal(repetida.respuesta.status, 409);
    assert.equal(repetida.datos.error.codigo, 'SURVEY_ALREADY_EXISTS');

    const detalle = await pedir(`/api/reportes/${idReporte}`);
    assert.equal(detalle.datos.data.reporte.encuesta.calificacion, 5);
    assert.equal(detalle.datos.data.reporte.tiene_encuesta, true);
    ok('POST /api/reportes/:id/encuesta valida, registra y no permite repetir');
  }

  // 6. Cambio de contraseña.
  {
    const incorrecta = await pedir('/api/auth/cambiar-password', {
      metodo: 'POST',
      cuerpo: {
        password_actual: 'Incorrecta#2026',
        password_nueva: PASSWORD_NUEVA
      }
    });
    assert.equal(incorrecta.respuesta.status, 401);

    const debil = await pedir('/api/auth/cambiar-password', {
      metodo: 'POST',
      cuerpo: { password_actual: PASSWORD, password_nueva: '123' }
    });
    assert.equal(debil.respuesta.status, 400);

    const igual = await pedir('/api/auth/cambiar-password', {
      metodo: 'POST',
      cuerpo: { password_actual: PASSWORD, password_nueva: PASSWORD }
    });
    assert.equal(igual.respuesta.status, 400);

    const cambio = await pedir('/api/auth/cambiar-password', {
      metodo: 'POST',
      cuerpo: { password_actual: PASSWORD, password_nueva: PASSWORD_NUEVA }
    });
    assert.equal(cambio.respuesta.status, 200);

    const anterior = await login(CORREO, PASSWORD);
    assert.equal(anterior.respuesta.status, 401);

    const nueva = await login(CORREO, PASSWORD_NUEVA);
    assert.equal(nueva.respuesta.status, 200);
    ok('POST /api/auth/cambiar-password valida y cambia la contraseña');
  }

  // 7. Páginas de la Fase 4.
  {
    const perfil = await pedir('/perfil.html');
    assert.equal(perfil.respuesta.status, 200);
    assert.match(String(perfil.datos), /Cambiar contraseña/);

    const encuestaPagina = await pedir(
      `/encuesta.html?reporte=${idReporte}`
    );
    assert.equal(encuestaPagina.respuesta.status, 200);
    assert.match(String(encuestaPagina.datos), /Calificar atención/);

    const mapa = await pedir('/mapa.html');
    assert.equal(mapa.respuesta.status, 200);
    assert.match(String(mapa.datos), /Mapa de tu colonia/);
    ok('Las páginas de perfil, encuesta y mapa se sirven correctamente');
  }

  console.log(`\nPrueba de humo completada: ${pasos} verificaciones.\n`);
} finally {
  await limpiar();
  await cerrarPool();
}
