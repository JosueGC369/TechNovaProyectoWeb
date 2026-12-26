import { api } from './api.js';
import './sidebar.js';
import { iniciarPanel } from './panel.js';
import {
  claseEstatus,
  crearBadge,
  etiquetaEstatus
} from './reportes-ui.js';

const formMapa = document.getElementById('form-mapa');
const filtroColonia = document.getElementById('filtro-colonia');
const filtroCategoria = document.getElementById('filtro-categoria');
const mapaEstado = document.getElementById('mapa-estado');
const mapaContenedor = document.getElementById('mapa');
const mapaFallback = document.getElementById('mapa-fallback');
const btnUbicacion = document.getElementById('btn-ubicacion');
const cercanosLista = document.getElementById('cercanos-lista');
const cercanosEstado = document.getElementById('cercanos-estado');
const cercanosContador = document.getElementById('cercanos-contador');

const CENTRO = [19.432608, -99.133209];
const FORZAR_FALLBACK =
  new URLSearchParams(window.location.search).get('modo') === 'svg';
let usuario = null;
let mapa = null;
let marcadores = [];
let celdas = [];

function colorPeso(peso, maximo) {
  if (maximo <= 1) return '#0e7c66';
  const proporcion = peso / maximo;
  if (proporcion >= 0.66) return '#dc2626';
  if (proporcion >= 0.33) return '#d97706';
  return '#0e7c66';
}

function iniciarMapa() {
  if (typeof maplibregl === 'undefined' || mapa) return Boolean(mapa);

  try {
    mapa = new maplibregl.Map({
      container: mapaContenedor,
      style: 'https://tiles.openfreemap.org/styles/liberty',
      center: [CENTRO[1], CENTRO[0]],
      zoom: 11.2,
      attributionControl: false
    });
    const instancia = mapa;

    mapa.addControl(
      new maplibregl.NavigationControl({ showCompass: false }),
      'top-left'
    );

    mapa.addControl(
      new maplibregl.AttributionControl({
        compact: true,
        customAttribution:
          '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · <a href="https://openfreemap.org/">OpenFreeMap</a>'
      })
    );

    mapa.scrollZoom.disable();

    mapa.on('error', (evento) => {
      const estado = evento?.error?.status;
      if ((estado !== 401 && estado !== 403) || mapa !== instancia) return;

      mapa = null;
      instancia.remove();
      mapaEstado.textContent =
        'No se pudo cargar el mapa; se muestra la vista esquematica.';
      renderFallback(celdas);
    });

    return true;
  } catch {
    mapa = null;
    return false;
  }
}

function renderFallback(celdasMapa) {
  mapaContenedor.hidden = true;
  mapaFallback.hidden = false;
  mapaFallback.textContent = '';

  const ancho = 760;
  const alto = 420;
  const margen = 44;

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', `0 0 ${ancho} ${alto}`);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Vista esquemática de zonas con reportes');

  const fondo = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  fondo.setAttribute('width', ancho);
  fondo.setAttribute('height', alto);
  fondo.setAttribute('fill', '#eef5fb');
  svg.append(fondo);

  for (let x = margen; x < ancho; x += 48) {
    const linea = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    linea.setAttribute('x1', x);
    linea.setAttribute('y1', 0);
    linea.setAttribute('x2', x);
    linea.setAttribute('y2', alto);
    linea.setAttribute('stroke', 'rgba(31,78,121,.08)');
    svg.append(linea);
  }

  for (let y = margen; y < alto; y += 48) {
    const linea = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    linea.setAttribute('x1', 0);
    linea.setAttribute('y1', y);
    linea.setAttribute('x2', ancho);
    linea.setAttribute('y2', y);
    linea.setAttribute('stroke', 'rgba(31,78,121,.08)');
    svg.append(linea);
  }

  if (celdasMapa.length === 0) {
    const texto = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    texto.setAttribute('x', ancho / 2);
    texto.setAttribute('y', alto / 2);
    texto.setAttribute('text-anchor', 'middle');
    texto.setAttribute('fill', '#64748b');
    texto.setAttribute('font-size', '16');
    texto.textContent = 'Sin zonas para mostrar con estos filtros.';
    svg.append(texto);
    mapaFallback.append(svg);
    return;
  }

  const latitudes = celdasMapa.map((celda) => celda.lat);
  const longitudes = celdasMapa.map((celda) => celda.lng);
  const minLat = Math.min(...latitudes) - 0.01;
  const maxLat = Math.max(...latitudes) + 0.01;
  const minLng = Math.min(...longitudes) - 0.01;
  const maxLng = Math.max(...longitudes) + 0.01;
  const maximo = Math.max(...celdasMapa.map((celda) => celda.peso), 1);

  for (const celda of celdasMapa) {
    const x =
      margen +
      ((celda.lng - minLng) / Math.max(maxLng - minLng, 0.0001)) *
        (ancho - margen * 2);
    const y =
      alto -
      margen -
      ((celda.lat - minLat) / Math.max(maxLat - minLat, 0.0001)) *
        (alto - margen * 2);

    const circulo = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'circle'
    );
    circulo.setAttribute('cx', String(x));
    circulo.setAttribute('cy', String(y));
    circulo.setAttribute('r', String(10 + celda.peso * 4));
    circulo.setAttribute('fill', colorPeso(celda.peso, maximo));
    circulo.setAttribute('fill-opacity', '0.78');
    circulo.setAttribute('stroke', '#ffffff');
    circulo.setAttribute('stroke-width', '2');
    svg.append(circulo);

    const etiqueta = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'text'
    );
    etiqueta.setAttribute('x', String(x));
    etiqueta.setAttribute('y', String(y + 5));
    etiqueta.setAttribute('text-anchor', 'middle');
    etiqueta.setAttribute('fill', '#ffffff');
    etiqueta.setAttribute('font-size', '13');
    etiqueta.setAttribute('font-weight', '800');
    etiqueta.textContent = String(celda.peso);
    svg.append(etiqueta);
  }

  mapaFallback.append(svg);
}

function pintarMapa(celdasMapa) {
  const total = celdasMapa.reduce((suma, celda) => suma + celda.peso, 0);
  const resumen =
    total === 0
      ? 'Sin reportes activos con estos filtros.'
      : `${total} ${total === 1 ? 'reporte' : 'reportes'} en ${celdasMapa.length} ${
          celdasMapa.length === 1 ? 'zona' : 'zonas'
        }.`;

  mapaEstado.textContent = resumen;
  mapaContenedor.hidden = false;
  mapaFallback.hidden = true;

  if (FORZAR_FALLBACK || !iniciarMapa()) {
    renderFallback(celdasMapa);
    return;
  }

  for (const marcador of marcadores) marcador.remove();
  marcadores = [];

  const maximo = Math.max(...celdasMapa.map((celda) => celda.peso), 1);

  for (const celda of celdasMapa) {
    const tamano = 30 + celda.peso * 6;
    const elemento = document.createElement('button');
    elemento.type = 'button';
    elemento.className = 'zona-marcador';
    elemento.style.width = `${tamano}px`;
    elemento.style.height = `${tamano}px`;
    elemento.style.background = colorPeso(celda.peso, maximo);
    elemento.textContent = String(celda.peso);
    elemento.setAttribute(
      'aria-label',
      `Zona con ${celda.peso} ${celda.peso === 1 ? 'reporte' : 'reportes'} activos`
    );

    const marcador = new maplibregl.Marker({
      element: elemento,
      anchor: 'center'
    })
      .setLngLat([celda.lng, celda.lat])
      .setPopup(
        new maplibregl.Popup({ offset: 18, closeButton: false }).setHTML(
          `<strong>${celda.peso} ${
            celda.peso === 1 ? 'reporte' : 'reportes'
          }</strong> activos en esta zona.`
        )
      )
      .addTo(mapa);

    marcadores.push(marcador);
  }

  if (celdasMapa.length > 0) {
    // Encuadra primero las zonas cercanas a la ciudad. Un reporte con
    // coordenadas lejanas no debe alejar el mapa de la colonia.
    const cercanas = celdasMapa.filter(
      (celda) =>
        Math.abs(celda.lat - CENTRO[0]) <= 0.75 &&
        Math.abs(celda.lng - CENTRO[1]) <= 1
    );
    const paraEncuadrar = cercanas.length > 0 ? cercanas : celdasMapa;
    const limites = new maplibregl.LngLatBounds();
    for (const celda of paraEncuadrar) limites.extend([celda.lng, celda.lat]);
    mapa.fitBounds(limites, { padding: 60, maxZoom: 14, duration: 0 });
  } else {
    mapa.jumpTo({ center: [CENTRO[1], CENTRO[0]], zoom: 11.2 });
  }

  setTimeout(() => mapa.resize(), 50);
}

async function cargarMapa() {
  const parametros = new URLSearchParams();

  const colonia = filtroColonia.value.trim();
  if (colonia) parametros.set('colonia', colonia);
  if (filtroCategoria.value) parametros.set('categoria', filtroCategoria.value);

  mapaEstado.textContent = 'Cargando mapa…';

  try {
    const datos = await api(
      `/api/publico/mapa-calor${parametros.toString() ? `?${parametros}` : ''}`
    );
    celdas = datos.data.celdas;
    pintarMapa(celdas);
  } catch (error) {
    mapaEstado.textContent =
      error.message ?? 'No pudimos cargar el mapa. Inténtalo de nuevo.';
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
  } catch {
  }
}



function crearBotonConfirmar(reporte) {
  if (!usuario) {
    const enlace = document.createElement('a');
    enlace.className = 'btn btn--secundario btn--chico';
    enlace.href = `/login.html?next=${encodeURIComponent('/mapa.html')}`;
    enlace.textContent = 'Inicia sesión para confirmar';
    return enlace;
  }

  if (usuario.rol !== 'ciudadano') {
    const nota = document.createElement('span');
    nota.className = 'texto-suave';
    nota.textContent = 'Solo los ciudadanos pueden confirmar.';
    return nota;
  }

  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'btn btn--primario btn--chico';
  boton.textContent = 'También me afecta';
  boton.addEventListener('click', async () => {
    boton.disabled = true;
    boton.textContent = 'Confirmando…';

    try {
      const respuesta = await api(`/api/reportes/${reporte.id}/confirmar`, {
        metodo: 'POST'
      });
      boton.textContent = 'Confirmado ✓';
      boton.className = 'btn btn--secundario btn--chico';
      reporte.confirmaciones = respuesta.data.confirmaciones;
      const contador = elementoContador(reporte);
      if (contador) {
        contador.textContent = `${reporte.confirmaciones} ${
          reporte.confirmaciones === 1 ? 'confirmación' : 'confirmaciones'
        }`;
      }
    } catch (error) {
      boton.disabled = false;
      boton.textContent = 'También me afecta';
      mapaEstado.textContent = error.message;
    }
  });

  return boton;
}

function elementoContador(reporte) {
  return document.querySelector(
    `[data-confirmaciones="${reporte.id}"]`
  );
}

function pintarCercanos(reportes) {
  cercanosLista.textContent = '';
  cercanosContador.textContent = String(reportes.length);
  cercanosEstado.hidden = reportes.length > 0;

  if (reportes.length === 0) {
    cercanosEstado.textContent =
      'No hay reportes activos en 1 km a la redonda.';
    return;
  }

  for (const reporte of reportes) {
    const tarjeta = document.createElement('article');
    tarjeta.className = 'cercano';

    const cabecera = document.createElement('div');
    cabecera.className = 'cercano__cabecera';

    const folio = document.createElement('strong');
    folio.textContent = reporte.folio;

    cabecera.append(
      folio,
      crearBadge(etiquetaEstatus(reporte.estatus), claseEstatus(reporte.estatus))
    );

    const titulo = document.createElement('h3');
    titulo.textContent = reporte.titulo;

    const datos = document.createElement('p');
    datos.className = 'cercano__datos';
    datos.textContent = `${reporte.categoria} · ${
      reporte.colonia || 'Sin colonia'
    } · a ${Math.round(reporte.distancia_m)} m`;

    const descripcion = document.createElement('p');
    descripcion.className = 'texto-suave';
    descripcion.textContent =
      reporte.descripcion.length > 140
        ? `${reporte.descripcion.slice(0, 140)}…`
        : reporte.descripcion;

    const pie = document.createElement('div');
    pie.className = 'cercano__pie';

    const contador = document.createElement('span');
    contador.className = 'badge';
    contador.dataset.confirmaciones = String(reporte.id);
    contador.textContent = `${reporte.confirmaciones} ${
      reporte.confirmaciones === 1 ? 'confirmación' : 'confirmaciones'
    }`;

    pie.append(contador, crearBotonConfirmar(reporte));

    tarjeta.append(cabecera, titulo, datos, descripcion, pie);
    cercanosLista.append(tarjeta);
  }
}

function buscarCerca() {
  if (!('geolocation' in navigator)) {
    cercanosEstado.hidden = false;
    cercanosEstado.textContent =
      'Tu navegador no permite obtener la ubicación.';
    return;
  }

  btnUbicacion.disabled = true;
  cercanosEstado.hidden = false;
  cercanosEstado.textContent = 'Obteniendo tu ubicación…';

  navigator.geolocation.getCurrentPosition(
    async (posicion) => {
      try {
        const lat = posicion.coords.latitude.toFixed(6);
        const lng = posicion.coords.longitude.toFixed(6);
        const datos = await api(
          `/api/reportes/cercanos?lat=${lat}&lng=${lng}&radio_m=1000`
        );
        pintarCercanos(datos.data.reportes);
      } catch (error) {
        cercanosEstado.hidden = false;
        cercanosEstado.textContent =
          error.message ?? 'No pudimos buscar reportes cercanos.';
      } finally {
        btnUbicacion.disabled = false;
      }
    },
    (error) => {
      const mensajes = {
        1: 'No diste permiso de ubicación.',
        2: 'No pudimos determinar tu ubicación.',
        3: 'La ubicación tardó demasiado.'
      };
      cercanosEstado.hidden = false;
      cercanosEstado.textContent = mensajes[error.code] ?? mensajes[2];
      btnUbicacion.disabled = false;
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
  );
}

formMapa.addEventListener('submit', (evento) => {
  evento.preventDefault();
  cargarMapa();
});

btnUbicacion.addEventListener('click', buscarCerca);

const cargaMapa = Promise.all([cargarCategorias(), cargarMapa()]);
const usuarioActual = await iniciarPanel();
if (usuarioActual) {
  usuario = usuarioActual;
  await cargaMapa;
}
