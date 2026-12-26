import './sidebar.js';
import { api } from './api.js';
import { iniciarPanel } from './panel.js';
import { mostrarAviso, ocultarAviso } from './ui.js';
import {
  crearBadge,
  crearCelda,
  claseEstatus,
  claseRiesgo,
  etiquetaEstatus,
  etiquetaRiesgo,
  formatearFecha
} from './reportes-ui.js';

const aviso = document.getElementById('aviso');
const formFiltros = document.getElementById('form-filtros');
const busqueda = document.getElementById('busqueda');
const filtroEstatus = document.getElementById('filtro-estatus');
const filtroRiesgo = document.getElementById('filtro-riesgo');
const filtroCategoria = document.getElementById('filtro-categoria');
const filtroColonia = document.getElementById('filtro-colonia');
const filtroOrden = document.getElementById('filtro-orden');
const contador = document.getElementById('contador-resultados');
const cargando = document.getElementById('cargando');
const tablaEnvoltura = document.getElementById('tabla-envoltura');
const filas = document.getElementById('filas-reportes');
const vacio = document.getElementById('vacio');
const paginacion = document.getElementById('paginacion');
const paginacionInfo = document.getElementById('paginacion-info');
const btnAnterior = document.getElementById('btn-anterior');
const btnSiguiente = document.getElementById('btn-siguiente');

const ESTATUS = new Set([
  'abierto',
  'en_proceso',
  'resuelto',
  'cancelado'
]);
const RIESGOS = new Set(['bajo', 'medio', 'alto']);

const estado = {
  page: 1,
  q: '',
  estatus: '',
  nivelRiesgo: '',
  categoria: '',
  colonia: '',
  orden: 'prioridad'
};

let total = 0;
let paginas = 1;
let limite = 20;
let cargandoLista = false;

function leerUrl() {
  const parametros = new URLSearchParams(window.location.search);
  const page = Number.parseInt(parametros.get('page') ?? '1', 10);

  estado.page = Number.isInteger(page) && page > 0 ? page : 1;
  estado.q = (parametros.get('q') ?? '').trim().slice(0, 150);
  estado.estatus = ESTATUS.has(parametros.get('estatus'))
    ? parametros.get('estatus')
    : '';
  estado.nivelRiesgo = RIESGOS.has(parametros.get('nivel_riesgo'))
    ? parametros.get('nivel_riesgo')
    : '';
  estado.categoria = /^\d+$/.test(parametros.get('categoria') ?? '')
    ? parametros.get('categoria')
    : '';
  estado.colonia = (parametros.get('colonia') ?? '').trim().slice(0, 100);
  estado.orden = parametros.get('orden') === 'fecha' ? 'fecha' : 'prioridad';
}

function escribirUrl() {
  const parametros = new URLSearchParams();

  if (estado.page > 1) parametros.set('page', String(estado.page));
  if (estado.q) parametros.set('q', estado.q);
  if (estado.estatus) parametros.set('estatus', estado.estatus);
  if (estado.nivelRiesgo) parametros.set('nivel_riesgo', estado.nivelRiesgo);
  if (estado.categoria) parametros.set('categoria', estado.categoria);
  if (estado.colonia) parametros.set('colonia', estado.colonia);
  if (estado.orden !== 'prioridad') parametros.set('orden', estado.orden);

  const consulta = parametros.toString();
  window.history.replaceState(
    null,
    '',
    `${window.location.pathname}${consulta ? `?${consulta}` : ''}`
  );
}

function sincronizarFormulario() {
  busqueda.value = estado.q;
  filtroEstatus.value = estado.estatus;
  filtroRiesgo.value = estado.nivelRiesgo;
  filtroCategoria.value = estado.categoria;
  filtroColonia.value = estado.colonia;
  filtroOrden.value = estado.orden;
}

function rutaListado() {
  const parametros = new URLSearchParams({
    page: String(estado.page),
    limit: String(limite),
    orden: estado.orden
  });

  if (estado.q) parametros.set('q', estado.q);
  if (estado.estatus) parametros.set('estatus', estado.estatus);
  if (estado.nivelRiesgo) parametros.set('nivel_riesgo', estado.nivelRiesgo);
  if (estado.categoria) parametros.set('categoria', estado.categoria);
  if (estado.colonia) parametros.set('colonia', estado.colonia);

  return `/api/reportes?${parametros.toString()}`;
}

function alternarCarga(activa) {
  cargando.hidden = !activa;
  if (activa) {
    tablaEnvoltura.hidden = true;
    vacio.hidden = true;
    paginacion.hidden = true;
  }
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

    const gestionar = document.createElement('a');
    gestionar.className = 'btn btn--primario btn--chico';
    gestionar.href = `/reporte.html?id=${reporte.id}`;
    gestionar.textContent = 'Gestionar';

    fila.append(
      crearCelda(enlace),
      crearCelda(titulo),
      crearCelda(reporte.categoria),
      crearCelda(
        crearBadge(etiquetaEstatus(reporte.estatus), claseEstatus(reporte.estatus))
      ),
      crearCelda(
        crearBadge(etiquetaRiesgo(reporte.nivel_riesgo), claseRiesgo(reporte.nivel_riesgo))
      ),
      crearCelda(reporte.cuadrilla || 'Sin asignar'),
      crearCelda(formatearFecha(reporte.fecha_creacion)),
      crearCelda(gestionar)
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

async function cargarMetricas() {
  try {
    const datos = await api('/api/admin/metricas');
    const metricas = datos.data;

    document.getElementById('metrica-abiertos').textContent =
      metricas.por_estatus.abierto;
    document.getElementById('metrica-en-proceso').textContent =
      metricas.por_estatus.en_proceso;
    document.getElementById('metrica-resueltos').textContent =
      metricas.por_estatus.resuelto;
  } catch (error) {
    mostrarAviso(
      aviso,
      error.message ?? 'No pudimos cargar las métricas operativas.'
    );
  }
}

async function cargarCategorias() {
  try {
    const datos = await api('/api/categorias');

    for (const categoria of datos.data.categorias) {
      const opcion = document.createElement('option');
      opcion.value = String(categoria.id);
      opcion.textContent = categoria.nombre;
      filtroCategoria.append(opcion);
    }

    filtroCategoria.value = estado.categoria;
  } catch {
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
      vacio.hidden = false;
      pintarPaginacion();
      return;
    }

    pintarFilas(reportes);
    tablaEnvoltura.hidden = false;
    vacio.hidden = true;
    pintarPaginacion();
  } catch (error) {
    alternarCarga(false);
    contador.textContent = 'No pudimos cargar la bandeja.';
    vacio.hidden = true;
    mostrarAviso(
      aviso,
      error.message ?? 'No pudimos cargar la bandeja. Inténtalo de nuevo.'
    );
  } finally {
    cargandoLista = false;
  }
}

function aplicarFiltros() {
  estado.q = busqueda.value.trim().slice(0, 150);
  estado.estatus = filtroEstatus.value;
  estado.nivelRiesgo = filtroRiesgo.value;
  estado.categoria = filtroCategoria.value;
  estado.colonia = filtroColonia.value.trim().slice(0, 100);
  estado.orden = filtroOrden.value;
  estado.page = 1;
  escribirUrl();
  cargar();
}

formFiltros.addEventListener('submit', (evento) => {
  evento.preventDefault();
  aplicarFiltros();
});

for (const control of [
  filtroEstatus,
  filtroRiesgo,
  filtroCategoria,
  filtroOrden
]) {
  control.addEventListener('change', aplicarFiltros);
}

document.getElementById('btn-limpiar').addEventListener('click', () => {
  estado.page = 1;
  estado.q = '';
  estado.estatus = '';
  estado.nivelRiesgo = '';
  estado.categoria = '';
  estado.colonia = '';
  estado.orden = 'prioridad';
  sincronizarFormulario();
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

leerUrl();
sincronizarFormulario();
const cargaInicial = Promise.all([
  cargarCategorias(),
  cargarMetricas(),
  cargar()
]);

const usuario = await iniciarPanel({ avisoId: 'aviso' });

if (usuario) {
  if (!['supervisor', 'admin'].includes(usuario.rol)) {
    window.location.replace('/app.html');
  } else {
    await cargaInicial;
  }
}
