import { api } from './api.js';
import {
  claseEstatus,
  claseRiesgo,
  etiquetaEstatus,
  etiquetaRiesgo,
  formatearFecha
} from './reportes-ui.js';

const cargando = document.getElementById('cargando');
const error = document.getElementById('error');
const errorTitulo = document.getElementById('error-titulo');
const errorTexto = document.getElementById('error-texto');
const reporte = document.getElementById('reporte');

const parametros = new URLSearchParams(window.location.search);
const token = (parametros.get('token') ?? '').trim();
const UUID_V4 =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function texto(id, valor, respaldo = '—') {
  const elemento = document.getElementById(id);
  if (elemento) elemento.textContent = valor || respaldo;
}

function mostrarError(titulo, mensaje) {
  cargando.hidden = true;
  reporte.hidden = true;
  error.hidden = false;
  errorTitulo.textContent = titulo;
  errorTexto.textContent = mensaje;
  document.title = `${titulo} — ReportaMX`;
}

function etiquetaEvidencia(tipo) {
  return tipo === 'cierre' ? 'Evidencia de cierre' : 'Foto del reporte';
}

function pintarGaleria(evidencias) {
  const galeria = document.getElementById('publico-galeria');
  galeria.textContent = '';
  document.getElementById('publico-evidencias-conteo').textContent = String(
    evidencias.length
  );

  if (evidencias.length === 0) {
    const vacio = document.createElement('div');
    vacio.className = 'galeria__vacio';
    vacio.textContent = 'Este reporte todavía no tiene evidencias fotográficas.';
    galeria.append(vacio);
    return;
  }

  for (const evidencia of evidencias) {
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
  if (!item.estatus_nuevo) return 'Actualización del reporte';
  if (!item.estatus_anterior) return 'Reporte abierto';
  return `Cambió a ${etiquetaEstatus(item.estatus_nuevo)}`;
}

function pintarHistorial(historial) {
  const lista = document.getElementById('publico-historial');
  lista.textContent = '';

  if (historial.length === 0) {
    const vacio = document.createElement('li');
    vacio.className = 'texto-suave';
    vacio.textContent = 'Sin movimientos registrados todavía.';
    lista.append(vacio);
    return;
  }

  for (const item of historial) {
    const elemento = document.createElement('li');
    elemento.className = 'linea-tiempo__item';

    const marca = document.createElement('span');
    marca.className = 'linea-tiempo__marca';
    marca.setAttribute('aria-hidden', 'true');

    const cuerpo = document.createElement('div');
    cuerpo.className = 'linea-tiempo__cuerpo';

    const titulo = document.createElement('strong');
    titulo.textContent = tituloHistorial(item);

    const fecha = document.createElement('span');
    fecha.className = 'linea-tiempo__fecha';
    fecha.textContent = formatearFecha(item.fecha, { conHora: true });

    cuerpo.append(titulo, fecha);
    elemento.append(marca, cuerpo);
    lista.append(elemento);
  }
}

function pintarReporte(datos) {
  texto('publico-folio', datos.folio);
  texto('publico-titulo', datos.titulo);
  texto('publico-descripcion', datos.descripcion);
  texto('publico-categoria', datos.categoria);
  texto('publico-dato-categoria', datos.categoria);
  texto('publico-colonia', datos.colonia, 'No indicada');
  texto('publico-creacion', formatearFecha(datos.fecha_creacion, { conHora: true }));
  texto('publico-limite', formatearFecha(datos.fecha_limite, { conHora: true }));
  texto(
    'publico-cierre',
    datos.fecha_cierre
      ? formatearFecha(datos.fecha_cierre, { conHora: true })
      : 'Sin cerrar'
  );

  const estatus = document.getElementById('publico-estatus');
  estatus.textContent = etiquetaEstatus(datos.estatus);
  estatus.className = `badge ${claseEstatus(datos.estatus)}`;

  const riesgo = document.getElementById('publico-riesgo');
  riesgo.textContent = `Riesgo ${etiquetaRiesgo(datos.nivel_riesgo).toLowerCase()}`;
  riesgo.className = `badge ${claseRiesgo(datos.nivel_riesgo)}`;

  const categoria = document.getElementById('publico-categoria');
  categoria.textContent = datos.categoria;

  document.getElementById('publico-login').href =
    `/login.html?next=${encodeURIComponent(`${window.location.pathname}${window.location.search}`)}`;

  pintarGaleria(datos.evidencias);
  pintarHistorial(datos.historial);

  cargando.hidden = true;
  error.hidden = true;
  reporte.hidden = false;
  document.title = `${datos.folio} — ReportaMX`;
}

async function compartir() {
  const boton = document.getElementById('btn-compartir');
  boton.disabled = true;

  try {
    if (navigator.share) {
      await navigator.share({
        title: `Reporte ${document.getElementById('publico-folio').textContent}`,
        text: document.getElementById('publico-titulo').textContent,
        url: window.location.href
      });
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(window.location.href);
      boton.textContent = '¡Enlace copiado!';
      setTimeout(() => {
        boton.textContent = 'Compartir';
      }, 2200);
    } else {
      window.prompt('Copia el enlace público:', window.location.href);
    }
  } catch (fallo) {
    if (fallo.name !== 'AbortError') {
      window.prompt('Copia el enlace público:', window.location.href);
    }
  } finally {
    boton.disabled = false;
  }
}

document.getElementById('btn-compartir').addEventListener('click', compartir);

if (!UUID_V4.test(token)) {
  mostrarError(
    'Enlace no válido',
    'El enlace de seguimiento está incompleto o no tiene el formato correcto.'
  );
} else {
  try {
    const respuesta = await api(`/api/publico/reportes/${token}`);
    pintarReporte(respuesta.data.reporte);
  } catch (fallo) {
    if (fallo.estado === 404) {
      mostrarError(
        'No encontramos el reporte',
        'El enlace no es válido o el reporte ya no está disponible.'
      );
    } else {
      mostrarError(
        'No pudimos cargar el reporte',
        fallo.message ?? 'Revisa tu conexión e inténtalo de nuevo.'
      );
    }
  }
}
