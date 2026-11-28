import './sidebar.js';
import { api } from './api.js';
import { iniciarPanel } from './panel.js';
import { mostrarAviso, ocultarAviso } from './ui.js';
import { formatearFecha } from './reportes-ui.js';

const aviso = document.getElementById('aviso');
const cargando = document.getElementById('cargando');
const panelError = document.getElementById('panel-error');
const errorTitulo = document.getElementById('error-titulo');
const errorTexto = document.getElementById('error-texto');
const panelExito = document.getElementById('panel-exito');
const exitoTexto = document.getElementById('exito-texto');
const panelFormulario = document.getElementById('panel-formulario');
const form = document.getElementById('form-encuesta');
const comentarios = document.getElementById('comentarios');
const contadorComentarios = document.getElementById('contador-comentarios');
const btnEnviar = document.getElementById('btn-enviar-encuesta');
const errorCalificacion = document.getElementById('error-calificacion');
const errorComentarios = document.getElementById('error-comentarios');

let usuarioActual = null;

const parametros = new URLSearchParams(window.location.search);
const idReporte = Number.parseInt(parametros.get('reporte') ?? '', 10);
const idValido = Number.isInteger(idReporte) && idReporte > 0;

function mostrarError(titulo, texto) {
  cargando.hidden = true;
  panelFormulario.hidden = true;
  panelExito.hidden = true;
  panelError.hidden = false;
  errorTitulo.textContent = titulo;
  errorTexto.textContent = texto;
}

function mostrarExito(calificacion, texto) {
  cargando.hidden = true;
  panelFormulario.hidden = true;
  panelError.hidden = true;
  panelExito.hidden = false;
  exitoTexto.textContent = texto;

  const estrellas = '★'.repeat(calificacion) + '☆'.repeat(5 - calificacion);
  document.getElementById('exito-texto').textContent =
    `${texto} Calificación: ${estrellas}`;
}

function pintarResumen(reporte) {
  document.getElementById('encuesta-folio').textContent = reporte.folio;
  document.getElementById('encuesta-titulo').textContent =
    `${reporte.titulo} · ${reporte.categoria} · cerrado el ${formatearFecha(
      reporte.fecha_cierre,
      { conHora: true }
    )}`;
  document.getElementById('exito-reporte').href = `/reporte.html?id=${reporte.id}`;
}

async function cargar() {
  if (!idValido) {
    mostrarError(
      'Falta el reporte',
      'Abre esta pantalla desde un reporte resuelto o usa el enlace de “Calificar”.'
    );
    return;
  }

  try {
    const datos = await api(`/api/reportes/${idReporte}`);
    const reporte = datos.data.reporte;

    if (usuarioActual?.rol !== 'ciudadano') {
      mostrarError(
        'Solo el ciudadano puede calificar',
        'Esta encuesta está reservada para la persona que creó el reporte.'
      );
      return;
    }

    pintarResumen(reporte);
    cargando.hidden = true;

    if (reporte.estatus !== 'resuelto') {
      mostrarError(
        'El reporte aún no está resuelto',
        'Podrás calificar la atención cuando la cuadrilla haya cerrado el reporte.'
      );
      return;
    }

    if (reporte.encuesta) {
      mostrarExito(
        reporte.encuesta.calificacion,
        'Ya habías respondido esta encuesta.'
      );
      return;
    }

    panelFormulario.hidden = false;
  } catch (error) {
    if (error.estado === 404) {
      mostrarError('Reporte no encontrado', 'El reporte no existe.');
    } else if (error.estado === 403) {
      mostrarError(
        'No tienes acceso',
        'Solo el dueño del reporte puede calificar la atención.'
      );
    } else {
      mostrarError(
        'No pudimos cargar el reporte',
        error.message ?? 'Inténtalo de nuevo.'
      );
    }
  }
}

form.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  ocultarAviso(aviso);
  errorCalificacion.textContent = '';
  errorComentarios.textContent = '';

  const seleccion = form.querySelector('input[name="calificacion"]:checked');
  const comentario = comentarios.value.trim();

  if (!seleccion) {
    errorCalificacion.textContent = 'Selecciona de 1 a 5 estrellas.';
    return;
  }

  btnEnviar.disabled = true;
  btnEnviar.textContent = 'Enviando…';

  try {
    const datos = await api(`/api/reportes/${idReporte}/encuesta`, {
      metodo: 'POST',
      cuerpo: {
        calificacion: Number(seleccion.value),
        comentarios: comentario
      }
    });

    mostrarExito(
      Number(seleccion.value),
      datos.data.mensaje ?? 'Tu opinión quedó registrada.'
    );
  } catch (error) {
    if (error.codigo === 'SURVEY_ALREADY_EXISTS') {
      mostrarError(
        'Encuesta ya registrada',
        'Este reporte ya tiene una encuesta. Gracias por tu participación.'
      );
    } else if (error.codigo === 'VALIDATION_ERROR' && error.detalles) {
      errorCalificacion.textContent =
        error.detalles.calificacion?.join(' ') ?? '';
      errorComentarios.textContent =
        error.detalles.comentarios?.join(' ') ?? '';
    } else {
      mostrarAviso(aviso, error.message);
    }
  } finally {
    btnEnviar.disabled = false;
    btnEnviar.textContent = 'Enviar encuesta';
  }
});

comentarios.addEventListener('input', () => {
  contadorComentarios.textContent = `${comentarios.value.length} / 2000`;
});

usuarioActual = await iniciarPanel({ avisoId: 'aviso' });

if (usuarioActual) {
  await cargar();
}
