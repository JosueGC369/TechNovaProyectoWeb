import { api } from './api.js';
import { iniciarPanel } from './panel.js';
import { mostrarAviso } from './ui.js';
import {
  crearBadge,
  crearCelda,
  claseEstatus,
  etiquetaEstatus,
  formatearFecha
} from './reportes-ui.js';

const aviso = document.getElementById('aviso');

function pintarMetricas(estadisticas) {
  const valores = {
    'metrica-total': estadisticas.total,
    'metrica-abiertos': estadisticas.abiertos,
    'metrica-en-proceso': estadisticas.en_proceso,
    'metrica-resueltos': estadisticas.resueltos
  };

  for (const [id, valor] of Object.entries(valores)) {
    const elemento = document.getElementById(id);
    if (elemento) elemento.textContent = String(valor);
  }
}

function pintarRecientes(reportes) {
  const vacio = document.getElementById('recientes-vacio');
  const tabla = document.getElementById('recientes-tabla');
  const filas = document.getElementById('recientes-filas');

  if (!filas || !tabla || !vacio) return;

  filas.textContent = '';

  if (reportes.length === 0) {
    vacio.hidden = false;
    tabla.hidden = true;
    return;
  }

  vacio.hidden = true;
  tabla.hidden = false;

  for (const reporte of reportes) {
    const fila = document.createElement('tr');

    const folio = document.createElement('a');
    folio.href = `/reporte.html?id=${reporte.id}`;
    folio.textContent = reporte.folio;
    folio.className = 'enlace-tabla';

    const titulo = document.createElement('div');
    titulo.className = 'celda-titulo';
    titulo.textContent = reporte.titulo;
    const categoria = document.createElement('span');
    categoria.className = 'celda-titulo__nota';
    categoria.textContent = reporte.categoria;
    titulo.append(categoria);

    fila.append(
      crearCelda(folio),
      crearCelda(titulo),
      crearCelda(
        crearBadge(etiquetaEstatus(reporte.estatus), claseEstatus(reporte.estatus))
      ),
      crearCelda(formatearFecha(reporte.fecha_creacion))
    );

    filas.append(fila);
  }
}

async function cargarResumen(usuario) {
  if (usuario.rol !== 'ciudadano') return;

  try {
    const [estadisticas, recientes] = await Promise.all([
      api('/api/reportes/mios/estadisticas'),
      api('/api/reportes/mios?limit=5&page=1')
    ]);

    pintarMetricas(estadisticas.data);
    pintarRecientes(recientes.data.reportes);
  } catch (error) {
    mostrarAviso(
      aviso,
      error.message ?? 'No pudimos cargar tu resumen. Recarga la página.'
    );
  }
}

const usuario = await iniciarPanel({ avisoId: 'aviso' });

if (usuario && usuario.rol !== 'ciudadano') {
  window.location.replace('/admin.html');
} else if (usuario) {
  await cargarResumen(usuario);
}
