import { api } from './api.js';
import { iniciarPanel } from './panel.js';
import { mostrarAviso, ocultarAviso } from './ui.js';
import {
  crearBadge,
  crearCelda,
  claseEstatus,
  etiquetaEstatus,
  formatearFecha
} from './reportes-ui.js';

const aviso = document.getElementById('aviso');
const formFiltros = document.getElementById('form-filtros');
const busqueda = document.getElementById('busqueda');
const filtroEstatus = document.getElementById('filtro-estatus');
const contador = document.getElementById('contador-resultados');
const cargando = document.getElementById('cargando');
const tablaEnvoltura = document.getElementById('tabla-envoltura');
const filas = document.getElementById('filas-reportes');
const vacio = document.getElementById('vacio');
const vacioTitulo = document.getElementById('vacio-titulo');
const vacioTexto = document.getElementById('vacio-texto');
const vacioAccion = document.getElementById('vacio-accion');
const paginacion = document.getElementById('paginacion');
const paginacionInfo = document.getElementById('paginacion-info');
const btnAnterior = document.getElementById('btn-anterior');
const btnSiguiente = document.getElementById('btn-siguiente');
const panelCancelar = document.getElementById('panel-cancelar');
const cancelarFolio = document.getElementById('cancelar-folio');
const motivoCancelacion = document.getElementById('motivo-cancelacion');
const errorCancelacion = document.getElementById('error-cancelacion');
const btnConfirmarCancelar = document.getElementById('btn-confirmar-cancelar');

const ESTATUS = new Set([
  'abierto',
  'en_proceso',
  'resuelto',
  'cancelado'
]);

const estado = {
  page: 1,
  estatus: '',
  q: ''
};

let total = 0;
let paginas = 1;
let limite = 10;
let reportePorCancelar = null;
let cargandoLista = false;

function leerUrl() {
  const parametros = new URLSearchParams(window.location.search);
  const page = Number.parseInt(parametros.get('page') ?? '1', 10);
  const estatus = parametros.get('estatus') ?? '';
  const q = (parametros.get('q') ?? '').trim();

  estado.page = Number.isInteger(page) && page > 0 ? page : 1;
  estado.estatus = ESTATUS.has(estatus) ? estatus : '';
  estado.q = q.slice(0, 150);
}

function escribirUrl() {
  const parametros = new URLSearchParams();

  if (estado.page > 1) parametros.set('page', String(estado.page));
  if (estado.estatus) parametros.set('estatus', estado.estatus);
  if (estado.q) parametros.set('q', estado.q);

  const consulta = parametros.toString();
  const url = `${window.location.pathname}${consulta ? `?${consulta}` : ''}`;
  window.history.replaceState(null, '', url);
}

function rutaListado() {
  const parametros = new URLSearchParams({
    page: String(estado.page),
    limit: String(limite)
  });

  if (estado.estatus) parametros.set('estatus', estado.estatus);
  if (estado.q) parametros.set('q', estado.q);

  return `/api/reportes/mios?${parametros.toString()}`;
}

function alternarCarga(activa) {
  cargando.hidden = !activa;
  if (activa) {
    tablaEnvoltura.hidden = true;
    vacio.hidden = true;
    paginacion.hidden = true;
  }
}

function crearBotonAccion(texto, clase, onClick) {
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = `btn ${clase} btn--chico`;
  boton.textContent = texto;
  boton.addEventListener('click', onClick);
  return boton;
}

function abrirCancelacion(reporte) {
  reportePorCancelar = reporte;
  cancelarFolio.textContent = `${reporte.folio} · ${reporte.titulo}`;
  motivoCancelacion.value = '';
  errorCancelacion.textContent = '';
  panelCancelar.hidden = false;
  panelCancelar.scrollIntoView({ behavior: 'smooth', block: 'center' });
  motivoCancelacion.focus();
}

function cerrarCancelacion() {
  panelCancelar.hidden = true;
  reportePorCancelar = null;
}

function pintarFilas(reportes) {
  filas.textContent = '';

  for (const reporte of reportes) {
    const fila = document.createElement('tr');

    const enlace = document.createElement('a');
    enlace.className = 'enlace-tabla';
    enlace.href = `/reporte.html?id=${reporte.id}`;
    enlace.textContent = reporte.folio;

    const titulo = document.createElement('div');
    titulo.className = 'celda-titulo';
    titulo.textContent = reporte.titulo;

    const zona = document.createElement('span');
    zona.className = 'celda-titulo__nota';
    zona.textContent = reporte.colonia || 'Sin colonia indicada';
    titulo.append(zona);

    const acciones = document.createElement('div');
    acciones.className = 'acciones-fila';

    const ver = document.createElement('a');
    ver.className = 'btn btn--secundario btn--chico';
    ver.href = `/reporte.html?id=${reporte.id}`;
    ver.textContent = 'Ver';
    acciones.append(ver);

    if (reporte.estatus === 'abierto') {
      acciones.append(
        crearBotonAccion('Cancelar', 'btn--fantasma', () =>
          abrirCancelacion(reporte)
        )
      );
    }

    if (reporte.estatus === 'resuelto' && !reporte.tiene_encuesta) {
      const calificar = document.createElement('a');
      calificar.className = 'btn btn--primario btn--chico';
      calificar.href = `/encuesta.html?reporte=${reporte.id}`;
      calificar.textContent = 'Calificar';
      acciones.append(calificar);
    }

    fila.append(
      crearCelda(enlace),
      crearCelda(titulo),
      crearCelda(reporte.categoria),
      crearCelda(
        crearBadge(etiquetaEstatus(reporte.estatus), claseEstatus(reporte.estatus))
      ),
      crearCelda(formatearFecha(reporte.fecha_creacion)),
      crearCelda(acciones)
    );

    filas.append(fila);
  }
}

function pintarPaginacion() {
  if (total === 0) {
    paginacion.hidden = true;
    return;
  }

  paginacion.hidden = false;

  const inicio = (estado.page - 1) * limite + 1;
  const fin = Math.min(estado.page * limite, total);

  paginacionInfo.textContent = `Mostrando ${inicio}–${fin} de ${total} ${
    total === 1 ? 'reporte' : 'reportes'
  }.`;
  btnAnterior.disabled = estado.page <= 1;
  btnSiguiente.disabled = estado.page >= paginas;
}

function pintarVacio() {
  const hayFiltros = Boolean(estado.q || estado.estatus);
  vacio.hidden = false;
  tablaEnvoltura.hidden = true;

  if (hayFiltros) {
    vacioTitulo.textContent = 'Sin resultados';
    vacioTexto.textContent =
      'No encontramos reportes que coincidan con tu búsqueda o el estatus seleccionado.';
    vacioAccion.textContent = 'Limpiar filtros';
    vacioAccion.href = '/mis-reportes.html';
    vacioAccion.onclick = null;
  } else {
    vacioTitulo.textContent = 'Aún no tienes reportes';
    vacioTexto.textContent =
      'Cuando crees tu primer reporte aparecerá aquí con su folio y estatus.';
    vacioAccion.textContent = 'Crear mi primer reporte';
    vacioAccion.href = '/reporte-nuevo.html';
    vacioAccion.onclick = null;
  }
}

async function cargar() {
  if (cargandoLista) return;
  cargandoLista = true;
  ocultarAviso(aviso);
  alternarCarga(true);
  contador.textContent = 'Cargando reportes…';

  try {
    const respuesta = await api(rutaListado());
    const reportes = respuesta.data.reportes;
    total = respuesta.meta?.total ?? reportes.length;
    paginas = Math.max(1, respuesta.meta?.pages ?? 1);
    limite = respuesta.meta?.limit ?? limite;

    if (total > 0 && estado.page > paginas) {
      estado.page = paginas;
      escribirUrl();
      cargandoLista = false;
      return cargar();
    }

    alternarCarga(false);
    contador.textContent = `${total} ${
      total === 1 ? 'reporte encontrado' : 'reportes encontrados'
    }.`;

    if (reportes.length === 0) {
      pintarVacio();
      pintarPaginacion();
      return;
    }

    pintarFilas(reportes);
    tablaEnvoltura.hidden = false;
    vacio.hidden = true;
    pintarPaginacion();
  } catch (error) {
    alternarCarga(false);
    contador.textContent = 'No pudimos cargar tus reportes.';
    vacio.hidden = true;
    mostrarAviso(
      aviso,
      error.message ?? 'No pudimos cargar tus reportes. Inténtalo de nuevo.'
    );
  } finally {
    cargandoLista = false;
  }
}

async function confirmarCancelacion() {
  if (!reportePorCancelar) return;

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
    await api(`/api/reportes/${reportePorCancelar.id}/cancelar`, {
      metodo: 'POST',
      cuerpo: { comentario_justificacion: comentario }
    });

    const folio = reportePorCancelar.folio;
    cerrarCancelacion();
    await cargar();
    mostrarAviso(aviso, `El reporte ${folio} quedó cancelado.`, 'exito');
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

formFiltros.addEventListener('submit', (evento) => {
  evento.preventDefault();
  estado.q = busqueda.value.trim().slice(0, 150);
  estado.estatus = filtroEstatus.value;
  estado.page = 1;
  escribirUrl();
  cargar();
});

filtroEstatus.addEventListener('change', () => {
  estado.estatus = filtroEstatus.value;
  estado.page = 1;
  escribirUrl();
  cargar();
});

document.getElementById('btn-limpiar').addEventListener('click', () => {
  busqueda.value = '';
  filtroEstatus.value = '';
  estado.q = '';
  estado.estatus = '';
  estado.page = 1;
  escribirUrl();
  cargar();
});

btnAnterior.addEventListener('click', () => {
  if (estado.page <= 1) return;
  estado.page -= 1;
  escribirUrl();
  cargar();
});

btnSiguiente.addEventListener('click', () => {
  if (estado.page >= paginas) return;
  estado.page += 1;
  escribirUrl();
  cargar();
});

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

leerUrl();
busqueda.value = estado.q;
filtroEstatus.value = estado.estatus;
const cargaInicial = cargar();

const usuario = await iniciarPanel({ avisoId: 'aviso' });

if (usuario) {
  if (usuario.rol !== 'ciudadano') {
    window.location.replace('/admin.html');
  } else {
    await cargaInicial;
  }
}
