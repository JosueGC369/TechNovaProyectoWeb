import { api } from './api.js';
import { iniciarPanel } from './panel.js';
import { mostrarAviso, ocultarAviso } from './ui.js';
import {
  claseEstatus,
  claseRiesgo,
  etiquetaEstatus,
  etiquetaRiesgo,
  formatearFecha
} from './reportes-ui.js';

const aviso = document.getElementById('aviso');
const cargando = document.getElementById('cargando');
const detalle = document.getElementById('detalle');
const panelCancelar = document.getElementById('panel-cancelar');
const motivoCancelacion = document.getElementById('motivo-cancelacion');
const errorCancelacion = document.getElementById('error-cancelacion');
const btnCancelar = document.getElementById('btn-cancelar');
const btnEncuesta = document.getElementById('btn-encuesta');
const btnConfirmarCancelar = document.getElementById('btn-confirmar-cancelar');
const panelOperacion = document.getElementById('panel-operacion');
const operacionCerrado = document.getElementById('operacion-cerrado');
const operacionFormularios = document.getElementById('operacion-formularios');
const operacionEstatus = document.getElementById('operacion-estatus');
const formAsignar = document.getElementById('form-asignar');
const formEstatusOperacion = document.getElementById('form-estatus');
const formCategoria = document.getElementById('form-categoria');
const formPrioridad = document.getElementById('form-prioridad');
const formEvidencia = document.getElementById('form-evidencia');
const asignarCuadrilla = document.getElementById('asignar-cuadrilla');
const estatusNuevo = document.getElementById('estatus-nuevo');
const categoriaNueva = document.getElementById('categoria-nueva');
const prioridadManual = document.getElementById('prioridad-manual');
const bloqueEvidencia = document.getElementById('bloque-evidencia');
const evidenciaFotos = document.getElementById('evidencia-fotos');

const TRANSICIONES = {
  abierto: ['en_proceso', 'cancelado'],
  en_proceso: ['resuelto', 'cancelado'],
  resuelto: [],
  cancelado: []
};

let categoriasOperacion = [];
let cuadrillasOperacion = [];

const parametros = new URLSearchParams(window.location.search);
const idReporte = Number.parseInt(parametros.get('id') ?? '', 10);
const idValido = Number.isInteger(idReporte) && idReporte > 0;

let usuarioActual = null;
let reporteActual = null;

function texto(id, valor, respaldo = '—') {
  const elemento = document.getElementById(id);
  if (elemento) elemento.textContent = valor || respaldo;
}

function pintarEncabezado(reporte) {
  texto('detalle-folio', reporte.folio);
  texto('detalle-titulo', reporte.titulo);

  const estatus = document.getElementById('detalle-estatus');
  estatus.textContent = etiquetaEstatus(reporte.estatus);
  estatus.className = `badge ${claseEstatus(reporte.estatus)}`;

  const riesgo = document.getElementById('detalle-riesgo');
  riesgo.textContent = `Riesgo ${etiquetaRiesgo(reporte.nivel_riesgo).toLowerCase()}`;
  riesgo.className = `badge ${claseRiesgo(reporte.nivel_riesgo)}`;

  texto('detalle-categoria', reporte.categoria);
  texto('detalle-descripcion', reporte.descripcion);

  document.title = `${reporte.folio} — ReportaMX`;
}

function pintarUbicacion(reporte) {
  const latitud = Number(reporte.latitud);
  const longitud = Number(reporte.longitud);
  const coordenadas = `${latitud.toFixed(6)}, ${longitud.toFixed(6)}`;

  texto('detalle-coordenadas', coordenadas);
  texto('detalle-colonia', reporte.colonia, 'No indicada');
  texto('detalle-direccion', reporte.direccion_aproximada, 'No indicada');
  texto('detalle-cp', reporte.codigo_postal, 'No indicado');

  const mapa = document.getElementById('detalle-mapa');
  mapa.href = `https://www.google.com/maps/search/?api=1&query=${latitud},${longitud}`;
}

function etiquetaEvidencia(tipo) {
  return (
    {
      ciudadano: 'Foto del ciudadano',
      cierre: 'Evidencia de cierre',
      supervisor: 'Evidencia del supervisor'
    }[tipo] ?? 'Evidencia'
  );
}

function pintarEvidencias(reporte) {
  const galeria = document.getElementById('detalle-galeria');
  const conteo = document.getElementById('detalle-evidencias-conteo');
  galeria.textContent = '';
  conteo.textContent = String(reporte.evidencias.length);

  if (reporte.evidencias.length === 0) {
    const vacio = document.createElement('div');
    vacio.className = 'galeria__vacio';
    vacio.textContent = 'Este reporte todavía no tiene evidencias fotográficas.';
    galeria.append(vacio);
    return;
  }

  for (const evidencia of reporte.evidencias) {
    const figura = document.createElement('figure');
    figura.className = 'galeria__foto';

    const enlace = document.createElement('a');
    enlace.href = evidencia.url;
    enlace.target = '_blank';
    enlace.rel = 'noopener noreferrer';

    const imagen = document.createElement('img');
    imagen.src = evidencia.url;
    imagen.alt = etiquetaEvidencia(evidencia.tipo);
    imagen.loading = 'lazy';

    enlace.append(imagen);

    const pie = document.createElement('figcaption');
    pie.textContent = `${etiquetaEvidencia(evidencia.tipo)} · ${formatearFecha(evidencia.fecha)}`;

    figura.append(enlace, pie);
    galeria.append(figura);
  }
}

function tituloHistorial(item) {
  if (item.accion === 'creacion') return 'Reporte creado';
  if (item.accion === 'cancelacion') return 'Reporte cancelado';
  if (item.estatus_nuevo) {
    return `Cambió a ${etiquetaEstatus(item.estatus_nuevo)}`;
  }
  return item.accion;
}

function pintarHistorial(reporte) {
  const lista = document.getElementById('detalle-historial');
  lista.textContent = '';

  if (reporte.historial.length === 0) {
    const vacio = document.createElement('li');
    vacio.className = 'texto-suave';
    vacio.textContent = 'Sin movimientos registrados.';
    lista.append(vacio);
    return;
  }

  for (const item of reporte.historial) {
    const elemento = document.createElement('li');
    elemento.className = 'linea-tiempo__item';

    const marca = document.createElement('span');
    marca.className = 'linea-tiempo__marca';
    marca.setAttribute('aria-hidden', 'true');

    const cuerpo = document.createElement('div');
    cuerpo.className = 'linea-tiempo__cuerpo';

    const titulo = document.createElement('strong');
    titulo.textContent = tituloHistorial(item);

    cuerpo.append(titulo);

    if (item.comentario) {
      const comentario = document.createElement('p');
      comentario.textContent = item.comentario;
      cuerpo.append(comentario);
    }

    const fecha = document.createElement('span');
    fecha.className = 'linea-tiempo__fecha';
    const autor = item.usuario ? ` · ${item.usuario}` : '';
    const cuadrilla = item.cuadrilla ? ` · ${item.cuadrilla}` : '';
    fecha.textContent = `${formatearFecha(item.fecha, { conHora: true })}${autor}${cuadrilla}`;
    cuerpo.append(fecha);

    elemento.append(marca, cuerpo);
    lista.append(elemento);
  }
}

function pintarFicha(reporte) {
  texto('ficha-categoria', reporte.categoria);
  texto('ficha-riesgo', etiquetaRiesgo(reporte.nivel_riesgo));
  texto('ficha-estatus', etiquetaEstatus(reporte.estatus));
  texto('ficha-confirmaciones', String(reporte.confirmaciones));
  texto('ficha-creacion', formatearFecha(reporte.fecha_creacion, { conHora: true }));
  texto('ficha-limite', formatearFecha(reporte.fecha_limite, { conHora: true }));
  texto(
    'ficha-cierre',
    reporte.fecha_cierre
      ? formatearFecha(reporte.fecha_cierre, { conHora: true })
      : 'Sin cerrar'
  );
  texto('ficha-cuadrilla', reporte.cuadrilla, 'Sin asignar');

  const panelEncuesta = document.getElementById('panel-encuesta');

  if (reporte.encuesta) {
    panelEncuesta.hidden = false;
    texto('encuesta-calificacion', `${reporte.encuesta.calificacion} de 5`);
    texto(
      'encuesta-comentarios',
      reporte.encuesta.comentarios,
      'Sin comentarios'
    );
  } else {
    panelEncuesta.hidden = true;
  }
}

function actualizarAcciones(reporte) {
  const esCiudadano = usuarioActual?.rol === 'ciudadano';
  btnCancelar.hidden = !(esCiudadano && reporte.estatus === 'abierto');

  const puedeCalificar =
    esCiudadano &&
    reporte.estatus === 'resuelto' &&
    !reporte.tiene_encuesta;

  btnEncuesta.hidden = !puedeCalificar;
  btnEncuesta.href = `/encuesta.html?reporte=${reporte.id}`;

  document.getElementById('btn-volver').href = esCiudadano
    ? '/mis-reportes.html'
    : '/admin.html';
}

async function cargarCatalogosStaff() {
  try {
    const [cuadrillas, categorias] = await Promise.all([
      api('/api/cuadrillas'),
      api('/api/categorias')
    ]);

    cuadrillasOperacion = cuadrillas.data.cuadrillas;
    categoriasOperacion = categorias.data.categorias;
  } catch (error) {
    mostrarAviso(
      aviso,
      error.message ?? 'No pudimos cargar los catálogos de operación.'
    );
  }
}

function llenarSelect(select, items, textoVacio, etiqueta) {
  select.textContent = '';

  const inicial = document.createElement('option');
  inicial.value = '';
  inicial.textContent = textoVacio;
  select.append(inicial);

  for (const item of items) {
    const opcion = document.createElement('option');
    opcion.value = String(item.id);
    opcion.textContent = etiqueta(item);
    select.append(opcion);
  }
}

function pintarOperacion(reporte) {
  const staff = usuarioActual?.rol !== 'ciudadano';
  panelOperacion.hidden = !staff;

  if (!staff) return;

  const cerrado = ['resuelto', 'cancelado'].includes(reporte.estatus);
  operacionEstatus.textContent = etiquetaEstatus(reporte.estatus);
  operacionEstatus.className = `badge ${claseEstatus(reporte.estatus)}`;
  operacionCerrado.hidden = !cerrado;
  operacionFormularios.hidden = cerrado;

  if (cerrado) return;

  llenarSelect(
    asignarCuadrilla,
    cuadrillasOperacion,
    'Selecciona una cuadrilla',
    (cuadrilla) => `${cuadrilla.nombre} · ${cuadrilla.especialidad}`
  );

  llenarSelect(
    categoriaNueva,
    categoriasOperacion,
    'Selecciona una categoría',
    (categoria) => categoria.nombre
  );

  estatusNuevo.textContent = '';
  const inicialEstatus = document.createElement('option');
  inicialEstatus.value = '';
  inicialEstatus.textContent = 'Selecciona el nuevo estatus';
  estatusNuevo.append(inicialEstatus);

  const tieneCierre = reporte.evidencias.some(
    (evidencia) => evidencia.tipo === 'cierre'
  );

  for (const estatus of TRANSICIONES[reporte.estatus] ?? []) {
    const opcion = document.createElement('option');
    opcion.value = estatus;
    opcion.textContent = etiquetaEstatus(estatus);

    if (estatus === 'resuelto' && !tieneCierre) {
      opcion.disabled = true;
      opcion.textContent = 'Resuelto (requiere evidencia de cierre)';
    }

    estatusNuevo.append(opcion);
  }

  const puedeSubirCierre = reporte.estatus === 'en_proceso';
  bloqueEvidencia.hidden = !puedeSubirCierre;
}

function pintarDetalle(reporte) {
  reporteActual = reporte;
  pintarEncabezado(reporte);
  pintarUbicacion(reporte);
  pintarEvidencias(reporte);
  pintarHistorial(reporte);
  pintarFicha(reporte);
  actualizarAcciones(reporte);
  pintarOperacion(reporte);

  cargando.hidden = true;
  detalle.hidden = false;
}

async function cargar() {
  if (!idValido) {
    cargando.hidden = true;
    mostrarAviso(aviso, 'No se indicó un reporte válido en el enlace.');
    return;
  }

  ocultarAviso(aviso);
  cargando.hidden = false;
  detalle.hidden = true;

  try {
    const respuesta = await api(`/api/reportes/${idReporte}`);
    pintarDetalle(respuesta.data.reporte);
  } catch (error) {
    cargando.hidden = true;

    if (error.estado === 404) {
      mostrarAviso(aviso, 'El reporte no existe o fue eliminado.');
    } else if (error.estado === 403) {
      mostrarAviso(aviso, 'No tienes permiso para consultar este reporte.');
    } else {
      mostrarAviso(
        aviso,
        error.message ?? 'No pudimos cargar el reporte. Inténtalo de nuevo.'
      );
    }
  }
}

function abrirCancelacion() {
  if (!reporteActual) return;
  document.getElementById('cancelar-folio').textContent =
    `${reporteActual.folio} · ${reporteActual.titulo}`;
  motivoCancelacion.value = '';
  errorCancelacion.textContent = '';
  panelCancelar.hidden = false;
  panelCancelar.scrollIntoView({ behavior: 'smooth', block: 'center' });
  motivoCancelacion.focus();
}

function cerrarCancelacion() {
  panelCancelar.hidden = true;
}

async function confirmarCancelacion() {
  if (!reporteActual) return;

  const comentario = motivoCancelacion.value.trim();

  if (comentario.length < 3) {
    errorCancelacion.textContent =
      'Escribe un motivo de al menos 3 caracteres.';
    motivoCancelacion.focus();
    return;
  }

  errorCancelacion.textContent = '';
  btnConfirmarCancelar.disabled = true;
  btnConfirmarCancelar.textContent = 'Cancelando…';

  try {
    await api(`/api/reportes/${reporteActual.id}/cancelar`, {
      metodo: 'POST',
      cuerpo: { comentario_justificacion: comentario }
    });

    cerrarCancelacion();
    await cargar();
    mostrarAviso(aviso, 'El reporte quedó cancelado.', 'exito');
  } catch (error) {
    if (error.codigo === 'VALIDATION_ERROR' && error.detalles) {
      errorCancelacion.textContent =
        error.detalles.comentario_justificacion?.join(' ') ??
        'Revisa el motivo de cancelación.';
    } else {
      mostrarAviso(aviso, error.message);
    }
  } finally {
    btnConfirmarCancelar.disabled = false;
    btnConfirmarCancelar.textContent = 'Sí, cancelar reporte';
  }
}

function mensajeDeError(error, campo) {
  return (
    error.detalles?.[campo]?.join?.(' ') ??
    error.message ??
    'No pudimos completar la operación.'
  );
}

async function ejecutarOperacion({
  ruta,
  metodo = 'PATCH',
  cuerpo,
  boton,
  textoExito
}) {
  const textoOriginal = boton.textContent;
  boton.disabled = true;
  boton.textContent = 'Guardando…';

  try {
    await api(ruta, { metodo, cuerpo });
    await cargar();
    mostrarAviso(aviso, textoExito, 'exito');
  } catch (error) {
    mostrarAviso(aviso, mensajeDeError(error, 'comentario_justificacion'));
  } finally {
    boton.disabled = false;
    boton.textContent = textoOriginal;
  }
}

formAsignar.addEventListener('submit', (evento) => {
  evento.preventDefault();
  if (!reporteActual) return;

  const idCuadrilla = asignarCuadrilla.value;

  if (!idCuadrilla) {
    mostrarAviso(aviso, 'Selecciona una cuadrilla.');
    return;
  }

  ejecutarOperacion({
    ruta: `/api/reportes/${reporteActual.id}/asignar`,
    cuerpo: {
      id_cuadrilla: Number(idCuadrilla)
    },
    boton: formAsignar.querySelector('button[type="submit"]'),
    textoExito: 'Cuadrilla asignada.'
  });
});

formEstatusOperacion.addEventListener('submit', (evento) => {
  evento.preventDefault();
  if (!reporteActual) return;

  const estatus = estatusNuevo.value;

  if (!estatus) {
    mostrarAviso(aviso, 'Selecciona el nuevo estatus.');
    return;
  }

  ejecutarOperacion({
    ruta: `/api/reportes/${reporteActual.id}/estatus`,
    cuerpo: {
      estatus
    },
    boton: formEstatusOperacion.querySelector('button[type="submit"]'),
    textoExito: 'Estatus actualizado.'
  });
});

formCategoria.addEventListener('submit', (evento) => {
  evento.preventDefault();
  if (!reporteActual) return;

  const idCategoria = categoriaNueva.value;

  if (!idCategoria) {
    mostrarAviso(aviso, 'Selecciona la nueva categoría.');
    return;
  }

  ejecutarOperacion({
    ruta: `/api/reportes/${reporteActual.id}/categoria`,
    cuerpo: {
      id_categoria: Number(idCategoria)
    },
    boton: formCategoria.querySelector('button[type="submit"]'),
    textoExito: 'Reporte reclasificado.'
  });
});

formPrioridad.addEventListener('submit', (evento) => {
  evento.preventDefault();
  if (!reporteActual) return;

  const prioridad = Number.parseInt(prioridadManual.value, 10);

  if (!Number.isInteger(prioridad) || prioridad < 1 || prioridad > 10) {
    mostrarAviso(aviso, 'La prioridad debe ser un número del 1 al 10.');
    return;
  }

  ejecutarOperacion({
    ruta: `/api/reportes/${reporteActual.id}/prioridad`,
    cuerpo: {
      prioridad
    },
    boton: formPrioridad.querySelector('button[type="submit"]'),
    textoExito: 'Prioridad actualizada.'
  });
});

formEvidencia.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  if (!reporteActual) return;

  const comentario = document
    .getElementById('evidencia-comentario')
    .value.trim();
  const archivos = Array.from(evidenciaFotos.files ?? []);
  const boton = formEvidencia.querySelector('button[type="submit"]');

  if (comentario.length < 3) {
    mostrarAviso(aviso, 'Escribe un comentario de al menos 3 caracteres.');
    return;
  }

  if (archivos.length === 0) {
    mostrarAviso(aviso, 'Adjunta al menos una foto de cierre.');
    return;
  }

  if (archivos.length > 3) {
    mostrarAviso(aviso, 'Puedes adjuntar como máximo 3 fotos.');
    return;
  }

  const tipos = new Set(['image/jpeg', 'image/png', 'image/webp']);

  for (const archivo of archivos) {
    if (!tipos.has(archivo.type)) {
      mostrarAviso(aviso, 'Solo se permiten imágenes JPG, PNG o WebP.');
      return;
    }
    if (archivo.size > 5 * 1024 * 1024) {
      mostrarAviso(aviso, 'Cada foto debe pesar 5 MB o menos.');
      return;
    }
  }

  const datos = new FormData();
  datos.append('tipo_evidencia', 'cierre');
  datos.append('comentario_justificacion', comentario);

  for (const archivo of archivos) {
    datos.append('fotos', archivo, archivo.name);
  }

  const textoOriginal = boton.textContent;
  boton.disabled = true;
  boton.textContent = 'Subiendo…';

  try {
    await api(`/api/reportes/${reporteActual.id}/evidencias`, {
      metodo: 'POST',
      cuerpo: datos
    });
    evidenciaFotos.value = '';
    await cargar();
    mostrarAviso(aviso, 'Evidencia de cierre registrada.', 'exito');
  } catch (error) {
    mostrarAviso(aviso, mensajeDeError(error, 'fotos'));
  } finally {
    boton.disabled = false;
    boton.textContent = textoOriginal;
  }
});

btnCancelar.addEventListener('click', abrirCancelacion);
document
  .getElementById('btn-cerrar-cancelar')
  .addEventListener('click', cerrarCancelacion);
document
  .getElementById('btn-volver-cancelar')
  .addEventListener('click', cerrarCancelacion);
btnConfirmarCancelar.addEventListener('click', confirmarCancelacion);

motivoCancelacion.addEventListener('input', () => {
  if (motivoCancelacion.value.trim().length >= 3) {
    errorCancelacion.textContent = '';
  }
});

usuarioActual = await iniciarPanel({ avisoId: 'aviso' });

if (usuarioActual) {
  const catalogos =
    usuarioActual.rol !== 'ciudadano' ? cargarCatalogosStaff() : null;
  await Promise.all([catalogos, cargar()]);
}
