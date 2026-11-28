import assert from 'node:assert/strict';
import { q, cerrarPool } from '../src/config/db.js';
import { eliminarCarpetaReporte } from '../src/utils/archivos.js';

const BASE = process.env.SMOKE_URL ?? 'http://localhost:3000';
const MARCA = Date.now();
const CORREO_1 = `humo.fase2.${MARCA}@technova.mx`;
const CORREO_2 = `humo.fase2.vecino.${MARCA}@technova.mx`;
const PASSWORD = 'Humo#2026';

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
    body: cuerpoEnviado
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

async function limpiar() {
  try {
    const reportes = await q(
      `SELECT r.id
       FROM reportes r
       JOIN usuarios u ON u.id = r.id_ciudadano
       WHERE u.correo LIKE 'humo.fase2.%@technova.mx'`
    );

    for (const reporte of reportes) {
      await eliminarCarpetaReporte(reporte.id);
    }

    await q(
      `DELETE FROM reportes
       WHERE id_ciudadano IN (
         SELECT id FROM usuarios WHERE correo LIKE 'humo.fase2.%@technova.mx'
       )`
    );
    await q("DELETE FROM usuarios WHERE correo LIKE 'humo.fase2.%@technova.mx'");
  } catch {
    // La limpieza es best-effort.
  }
}

function formaReporte(categoriaId, extra = {}) {
  return {
    titulo: 'Reporte de humo de la Fase 2',
    descripcion:
      'Descripción suficientemente larga para validar el flujo completo de reportes.',
    id_categoria: categoriaId,
    nivel_riesgo: 'medio',
    latitud: 19.71,
    longitud: -99.41,
    colonia: 'Colonia de prueba',
    codigo_postal: '06000',
    direccion_aproximada: 'Calle de prueba 123',
    ...extra
  };
}

function formaFoto(categoriaId, extra = {}) {
  const forma = new FormData();
  const datos = formaReporte(categoriaId, extra);

  for (const [clave, valor] of Object.entries(datos)) {
    forma.append(clave, String(valor));
  }

  forma.append('fotos', new Blob([PNG], { type: 'image/png' }), 'evidencia.png');
  return forma;
}

console.log(`\nPrueba de humo de la Fase 2 contra ${BASE}\n`);

try {
  await limpiar();
  await esperarServidor();

  let categorias = [];
  let primerReporte = null;
  let reporteFoto = null;
  let reportesCreados = [];

  // 1. Salud.
  {
    const { respuesta, datos } = await pedir('/health');
    assert.equal(respuesta.status, 200);
    assert.equal(datos.data.db, 'up');
    ok('GET /health responde 200 con base disponible');
  }

  // 2. Categorías.
  {
    const { respuesta, datos } = await pedir('/api/categorias');
    assert.equal(respuesta.status, 200);
    categorias = datos.data.categorias;
    assert.ok(categorias.length >= 6);
    assert.ok(categorias.every((categoria) => categoria.nombre));
    ok(`GET /api/categorias devuelve ${categorias.length} categorías activas`);
  }

  // 3. Registro y login del ciudadano.
  {
    const registro = await pedir('/api/auth/registro', {
      metodo: 'POST',
      cuerpo: { nombre: 'Humo Fase Dos', correo: CORREO_1, password: PASSWORD }
    });
    assert.equal(registro.respuesta.status, 201);

    const login = await pedir('/api/auth/login', {
      metodo: 'POST',
      cuerpo: { correo: CORREO_1, password: PASSWORD }
    });
    assert.equal(login.respuesta.status, 200);
    assert.equal(login.datos.data.usuario.rol, 'ciudadano');
    ok('Un ciudadano nuevo puede registrarse e iniciar sesión');
  }

  // 4. Crear reporte.
  {
    const { respuesta, datos } = await pedir('/api/reportes', {
      metodo: 'POST',
      cuerpo: formaReporte(categorias[0].id, {
        nivel_riesgo: 'alto',
        latitud: 19.7001,
        longitud: -99.4001
      })
    });

    assert.equal(respuesta.status, 201);
    assert.match(datos.data.folio, /^RMX-\d{6,}$/);
    assert.match(
      datos.data.token_publico,
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    );
    assert.match(datos.data.url_publica, /seguimiento\.html\?token=/);

    primerReporte = datos.data;
    reportesCreados.push(primerReporte.id);
    ok(`POST /api/reportes crea el folio ${datos.data.folio} con token público`);
  }

  // 5. Detalle e historial inicial.
  {
    const { respuesta, datos } = await pedir(
      `/api/reportes/${primerReporte.id}`
    );
    assert.equal(respuesta.status, 200);

    const reporte = datos.data.reporte;
    assert.equal(reporte.estatus, 'abierto');
    assert.equal(reporte.evidencias.length, 0);
    assert.ok(reporte.historial.length >= 1);
    assert.equal(reporte.historial[0].accion, 'creacion');
    assert.equal(reporte.latitud, 19.7001);
    ok('GET /api/reportes/:id devuelve el detalle con historial inicial');
  }

  // 6. Duplicado cercano.
  {
    const { respuesta, datos } = await pedir('/api/reportes', {
      metodo: 'POST',
      cuerpo: formaReporte(categorias[0].id, {
        titulo: 'Reporte duplicado de humo',
        latitud: 19.7001,
        longitud: -99.4001
      })
    });

    assert.equal(respuesta.status, 409);
    assert.equal(datos.error.codigo, 'POSSIBLE_DUPLICATE');
    assert.ok(datos.error.detalles.candidatos.length >= 1);
    assert.equal(datos.error.detalles.radio_m, 30);
    ok('POST /api/reportes detecta duplicados y devuelve los candidatos');
  }

  // 7. Forzar el reporte distinto.
  {
    const { respuesta, datos } = await pedir('/api/reportes', {
      metodo: 'POST',
      cuerpo: formaReporte(categorias[0].id, {
        titulo: 'Reporte distinto de humo',
        latitud: 19.7001,
        longitud: -99.4001,
        forzar: true
      })
    });

    assert.equal(respuesta.status, 201);
    reportesCreados.push(datos.data.id);
    ok('POST /api/reportes con forzar=true crea el reporte distinto');
  }

  // 8. Reporte con foto.
  {
    const { respuesta, datos } = await pedir('/api/reportes', {
      metodo: 'POST',
      cuerpo: formaFoto(categorias[0].id, {
        titulo: 'Reporte con evidencia de humo',
        latitud: 19.7101,
        longitud: -99.4101
      })
    });

    assert.equal(respuesta.status, 201);
    reporteFoto = datos.data;
    reportesCreados.push(reporteFoto.id);
    ok('POST /api/reportes acepta multipart con una foto PNG');
  }

  // 9. La evidencia se sirve como imagen.
  {
    const detalle = await pedir(`/api/reportes/${reporteFoto.id}`);
    const evidencia = detalle.datos.data.reporte.evidencias[0];

    assert.ok(evidencia);
    assert.match(
      evidencia.url,
      /^(?:\/uploads\/reportes\/\d+\/.+\.png|https:\/\/.+\.supabase\.co\/storage\/v1\/object\/public\/[^/]+\/reportes\/\d+\/.+\.png)$/
    );

    const urlImagen = /^https?:\/\//.test(evidencia.url)
      ? evidencia.url
      : `${BASE}${evidencia.url}`;
    const imagen = await fetch(urlImagen);
    assert.equal(imagen.status, 200);
    assert.match(imagen.headers.get('content-type') ?? '', /image\/png/);
    ok('La foto se guarda, se registra como evidencia y se sirve correctamente');
  }

  // 10. Tipo de archivo inválido.
  {
    const forma = new FormData();
    for (const [clave, valor] of Object.entries(
      formaReporte(categorias[0].id, { latitud: 19.7201, longitud: -99.4201 })
    )) {
      forma.append(clave, String(valor));
    }
    forma.append(
      'fotos',
      new Blob([Buffer.from('%PDF-1.4')], { type: 'application/pdf' }),
      'documento.pdf'
    );

    const { respuesta, datos } = await pedir('/api/reportes', {
      metodo: 'POST',
      cuerpo: forma
    });

    assert.equal(respuesta.status, 400);
    assert.equal(datos.error.codigo, 'INVALID_FILE_TYPE');
    ok('POST /api/reportes rechaza archivos que no son imágenes');
  }

  // 11. Archivo demasiado grande.
  {
    const grande = Buffer.alloc(5 * 1024 * 1024 + 1024);
    PNG.copy(grande);

    const forma = new FormData();
    for (const [clave, valor] of Object.entries(
      formaReporte(categorias[0].id, { latitud: 19.7301, longitud: -99.4301 })
    )) {
      forma.append(clave, String(valor));
    }
    forma.append('fotos', new Blob([grande], { type: 'image/png' }), 'grande.png');

    const { respuesta, datos } = await pedir('/api/reportes', {
      metodo: 'POST',
      cuerpo: forma
    });

    assert.equal(respuesta.status, 413);

    if (datos?.error?.codigo) {
      assert.equal(datos.error.codigo, 'FILE_TOO_LARGE');
    } else {
      // En Vercel el cuerpo se corta antes de llegar a Express y la
      // respuesta 413 no incluye el JSON de la app.
      assert.match(new URL(BASE).hostname, /\.vercel\.app$/i);
    }

    ok('POST /api/reportes rechaza fotos de más de 5 MB');
  }

  // 12. Límite diario: dos reportes más y el sexto falla.
  {
    for (const [indice, latitud] of [19.7401, 19.7501].entries()) {
      const { respuesta, datos } = await pedir('/api/reportes', {
        metodo: 'POST',
        cuerpo: formaReporte(categorias[0].id, {
          titulo: `Reporte de límite ${indice + 1}`,
          latitud,
          longitud: -99.4401 - indice / 10,
          forzar: true
        })
      });

      assert.equal(respuesta.status, 201);
      reportesCreados.push(datos.data.id);
    }

    const { respuesta, datos } = await pedir('/api/reportes', {
      metodo: 'POST',
      cuerpo: formaReporte(categorias[0].id, {
        titulo: 'Reporte que supera el límite',
        latitud: 19.7601,
        longitud: -99.4601,
        forzar: true
      })
    });

    assert.equal(respuesta.status, 429);
    assert.equal(datos.error.codigo, 'DAILY_REPORT_LIMIT');
    ok('POST /api/reportes aplica el límite diario de 5 reportes');
  }

  // 13. Estadísticas.
  {
    const { respuesta, datos } = await pedir('/api/reportes/mios/estadisticas');
    assert.equal(respuesta.status, 200);
    assert.equal(datos.data.total, 5);
    assert.equal(datos.data.abiertos, 5);
    ok('GET /api/reportes/mios/estadisticas devuelve los conteos reales');
  }

  // 14. Listado paginado.
  {
    const { respuesta, datos } = await pedir('/api/reportes/mios?page=1&limit=2');
    assert.equal(respuesta.status, 200);
    assert.equal(datos.data.reportes.length, 2);
    assert.equal(datos.meta.total, 5);
    assert.equal(datos.meta.pages, 3);
    ok('GET /api/reportes/mios pagina y devuelve meta con total y páginas');
  }

  // 15. Filtros.
  {
    const abiertos = await pedir('/api/reportes/mios?estatus=abierto');
    assert.equal(abiertos.respuesta.status, 200);
    assert.equal(abiertos.datos.meta.total, 5);

    const busqueda = await pedir(
      `/api/reportes/mios?q=${encodeURIComponent(primerReporte.folio)}`
    );
    assert.equal(busqueda.respuesta.status, 200);
    assert.equal(busqueda.datos.meta.total, 1);

    const invalido = await pedir('/api/reportes/mios?estatus=perdido');
    assert.equal(invalido.respuesta.status, 400);
    assert.equal(invalido.datos.error.codigo, 'VALIDATION_ERROR');
    ok('GET /api/reportes/mios filtra por estatus, busca por folio y valida el estatus');
  }

  // 16. Enlace público sin datos personales ni coordenadas.
  {
    const { respuesta, datos } = await pedir(
      `/api/publico/reportes/${primerReporte.token_publico}`
    );
    assert.equal(respuesta.status, 200);

    const publico = datos.data.reporte;
    assert.equal(publico.folio, primerReporte.folio);
    assert.equal(publico.id, undefined);
    assert.equal(publico.latitud, undefined);
    assert.equal(publico.longitud, undefined);
    assert.equal(publico.direccion_aproximada, undefined);
    ok('GET /api/publico/reportes/:token no expone id, coordenadas ni dirección');
  }

  // 17. Confirmaciones ciudadanas.
  {
    await pedir('/api/auth/registro', {
      metodo: 'POST',
      cuerpo: {
        nombre: 'Vecino de Humo',
        correo: CORREO_2,
        password: PASSWORD
      }
    });

    const login = await pedir('/api/auth/login', {
      metodo: 'POST',
      cuerpo: { correo: CORREO_2, password: PASSWORD }
    });
    assert.equal(login.respuesta.status, 200);

    const confirmacion = await pedir(
      `/api/reportes/${primerReporte.id}/confirmar`,
      { metodo: 'POST' }
    );
    assert.equal(confirmacion.respuesta.status, 201);
    assert.equal(confirmacion.datos.data.confirmaciones, 1);

    const repetida = await pedir(
      `/api/reportes/${primerReporte.id}/confirmar`,
      { metodo: 'POST' }
    );
    assert.equal(repetida.respuesta.status, 409);
    assert.equal(repetida.datos.error.codigo, 'ALREADY_CONFIRMED');

    const detalleAjeno = await pedir(`/api/reportes/${primerReporte.id}`);
    assert.equal(detalleAjeno.respuesta.status, 403);

    ok('Un vecino puede confirmar un reporte, no repetirlo ni ver el detalle privado');
  }

  // 18. El dueño no confirma su propio reporte.
  {
    await pedir('/api/auth/login', {
      metodo: 'POST',
      cuerpo: { correo: CORREO_1, password: PASSWORD }
    });

    const { respuesta, datos } = await pedir(
      `/api/reportes/${primerReporte.id}/confirmar`,
      { metodo: 'POST' }
    );
    assert.equal(respuesta.status, 403);
    assert.equal(datos.error.codigo, 'FORBIDDEN');
    ok('El dueño no puede confirmar su propio reporte');
  }

  // 19. Cancelación con motivo.
  {
    const reporteCancelar = reportesCreados[1];

    const sinMotivo = await pedir(
      `/api/reportes/${reporteCancelar}/cancelar`,
      { metodo: 'POST', cuerpo: {} }
    );
    assert.equal(sinMotivo.respuesta.status, 400);
    assert.ok(
      sinMotivo.datos.error.detalles.comentario_justificacion
    );

    const cancelado = await pedir(
      `/api/reportes/${reporteCancelar}/cancelar`,
      {
        metodo: 'POST',
        cuerpo: { comentario_justificacion: 'El problema ya fue reparado.' }
      }
    );
    assert.equal(cancelado.respuesta.status, 200);

    const repetido = await pedir(
      `/api/reportes/${reporteCancelar}/cancelar`,
      {
        metodo: 'POST',
        cuerpo: { comentario_justificacion: 'Segundo intento de cancelación.' }
      }
    );
    assert.equal(repetido.respuesta.status, 409);
    assert.equal(repetido.datos.error.codigo, 'INVALID_REPORT_STATUS');
    ok('POST /api/reportes/:id/cancelar exige motivo y solo cancela una vez');
  }

  // 20. Staff: lectura global y escritura restringida.
  {
    await pedir('/api/auth/login', {
      metodo: 'POST',
      cuerpo: { correo: 'supervisor@technova.mx', password: 'Demo#2026' }
    });

    const detalle = await pedir(`/api/reportes/${primerReporte.id}`);
    assert.equal(detalle.respuesta.status, 200);

    const cancelar = await pedir(
      `/api/reportes/${reportesCreados[2]}/cancelar`,
      {
        metodo: 'POST',
        cuerpo: { comentario_justificacion: 'Intento del supervisor.' }
      }
    );
    assert.equal(cancelar.respuesta.status, 403);

    const crear = await pedir('/api/reportes', {
      metodo: 'POST',
      cuerpo: formaReporte(categorias[0].id, { forzar: true })
    });
    assert.equal(crear.respuesta.status, 403);
    ok('El supervisor puede ver el detalle pero no crear ni cancelar reportes');
  }

  // 21. Páginas de la Fase 2.
  {
    const pagina = await pedir(`/reporte.html?id=${primerReporte.id}`);
    assert.equal(pagina.respuesta.status, 200);
    assert.match(String(pagina.datos), /Detalle del reporte/);

    const nueva = await pedir('/reporte-nuevo.html');
    assert.equal(nueva.respuesta.status, 200);
    assert.match(String(nueva.datos), /Publicar reporte/);

    const lista = await pedir('/mis-reportes.html');
    assert.equal(lista.respuesta.status, 200);
    assert.match(String(lista.datos), /Listado de reportes/);
    ok('Las páginas de crear, listar y detalle se sirven con sesión activa');
  }

  console.log(`\nPrueba de humo completada: ${pasos} verificaciones.\n`);
} finally {
  await limpiar();
  await cerrarPool();
}
