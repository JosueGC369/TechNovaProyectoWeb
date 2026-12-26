import './sidebar.js';
import { api } from './api.js';
import { iniciarPanel } from './panel.js';
import { mostrarAviso, ocultarAviso } from './ui.js';
import { formatearFecha } from './reportes-ui.js';

const aviso = document.getElementById('aviso');
const filtroLeidas = document.getElementById('filtro-leidas');
const cargando = document.getElementById('cargando');
const lista = document.getElementById('lista-notificaciones');
const vacio = document.getElementById('vacio');
const contador = document.getElementById('contador-no-leidas');
const btnMarcarTodas = document.getElementById('btn-marcar-todas');

let cargandoLista = false;

function ruta() {
  const leidas = filtroLeidas.value;
  return leidas === ''
    ? '/api/notificaciones'
    : `/api/notificaciones?leidas=${encodeURIComponent(leidas)}`;
}

function crearNotificacion(notificacion) {
  const elemento = document.createElement('article');
  elemento.className = `notificacion ${
    notificacion.leida ? '' : 'notificacion--nueva'
  }`.trim();

  const marca = document.createElement('span');
  marca.className = 'notificacion__marca';
  marca.setAttribute('aria-hidden', 'true');
  marca.textContent = notificacion.leida ? '✓' : '•';

  const cuerpo = document.createElement('div');
  cuerpo.className = 'notificacion__cuerpo';

  const mensaje = document.createElement('p');
  mensaje.textContent = notificacion.mensaje;

  const fecha = document.createElement('span');
  fecha.className = 'notificacion__fecha';
  fecha.textContent = formatearFecha(notificacion.fecha, { conHora: true });

  cuerpo.append(mensaje, fecha);

  const acciones = document.createElement('div');
  acciones.className = 'notificacion__acciones';

  if (notificacion.id_reporte) {
    const enlace = document.createElement('a');
    enlace.className = 'btn btn--secundario btn--chico';
    enlace.href = `/reporte.html?id=${notificacion.id_reporte}`;
    enlace.textContent = 'Ver reporte';
    acciones.append(enlace);
  }

  if (!notificacion.leida) {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'btn btn--fantasma btn--chico';
    boton.textContent = 'Marcar leída';
    boton.addEventListener('click', () => marcarLeida(notificacion, boton));
    acciones.append(boton);
  }

  elemento.append(marca, cuerpo, acciones);
  return elemento;
}

async function cargar() {
  if (cargandoLista) return;
  cargandoLista = true;
  ocultarAviso(aviso);
  cargando.hidden = false;
  lista.hidden = true;
  vacio.hidden = true;

  try {
    const datos = await api(ruta());
    const notificaciones = datos.data.notificaciones;

    contador.textContent = `${datos.data.no_leidas} sin leer`;
    contador.className = `badge ${
      datos.data.no_leidas > 0 ? 'badge--ambar' : 'badge--teal'
    }`;
    btnMarcarTodas.disabled = datos.data.no_leidas === 0;

    lista.textContent = '';
    cargando.hidden = true;

    if (notificaciones.length === 0) {
      vacio.hidden = false;
      return;
    }

    for (const notificacion of notificaciones) {
      lista.append(crearNotificacion(notificacion));
    }

    lista.hidden = false;
  } catch (error) {
    cargando.hidden = true;
    mostrarAviso(
      aviso,
      error.message ?? 'No pudimos cargar las notificaciones.'
    );
  } finally {
    cargandoLista = false;
  }
}

async function marcarLeida(notificacion, boton) {
  boton.disabled = true;
  boton.textContent = 'Guardando…';

  try {
    await api(`/api/notificaciones/${notificacion.id}/leida`, {
      metodo: 'PATCH'
    });
    await cargar();
  } catch (error) {
    boton.disabled = false;
    boton.textContent = 'Marcar leída';
    mostrarAviso(aviso, error.message);
  }
}

btnMarcarTodas.addEventListener('click', async () => {
  btnMarcarTodas.disabled = true;
  btnMarcarTodas.textContent = 'Guardando…';

  try {
    await api('/api/notificaciones/leidas', { metodo: 'PATCH' });
    await cargar();
    mostrarAviso(aviso, 'Todas las notificaciones quedaron como leídas.', 'exito');
  } catch (error) {
    mostrarAviso(aviso, error.message);
  } finally {
    btnMarcarTodas.textContent = 'Marcar todas como leídas';
    btnMarcarTodas.disabled = false;
  }
});

filtroLeidas.addEventListener('change', cargar);

const cargaInicial = cargar();
const usuario = await iniciarPanel({ avisoId: 'aviso' });

if (usuario) await cargaInicial;
