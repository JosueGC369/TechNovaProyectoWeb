import './sidebar.js';
import { api } from './api.js';
import { iniciarPanel } from './panel.js';
import { mostrarAviso, ocultarAviso } from './ui.js';

const aviso = document.getElementById('aviso');
const graficaEstatus = document.getElementById('grafica-estatus');
const graficaCategorias = document.getElementById('grafica-categorias');
const graficaColonias = document.getElementById('grafica-colonias');
const categoriasLista = document.getElementById('categorias-lista');

const ETIQUETAS_ESTADO = {
  abierto: 'Abierto',
  en_proceso: 'En proceso',
  resuelto: 'Resuelto',
  cancelado: 'Cancelado'
};

let usuarioActual = null;

function crearBarra({ etiqueta, valor, maximo, sufijo = '' }) {
  const fila = document.createElement('div');
  fila.className = 'grafica-fila';

  const nombre = document.createElement('span');
  nombre.className = 'grafica-fila__etiqueta';
  nombre.textContent = etiqueta;

  const pista = document.createElement('span');
  pista.className = 'grafica-fila__pista';

  const relleno = document.createElement('span');
  relleno.className = 'grafica-fila__relleno';
  const porcentaje = maximo > 0 ? Math.round((valor / maximo) * 100) : 0;
  relleno.style.width = `${Math.max(porcentaje, valor > 0 ? 4 : 0)}%`;
  pista.append(relleno);

  const numero = document.createElement('strong');
  numero.className = 'grafica-fila__valor';
  numero.textContent = `${valor}${sufijo}`;

  fila.append(nombre, pista, numero);
  return fila;
}

function pintarBarras(contenedor, items, { sufijo = '' } = {}) {
  contenedor.textContent = '';

  if (items.length === 0) {
    const vacio = document.createElement('p');
    vacio.className = 'texto-suave';
    vacio.textContent = 'Sin datos todavía.';
    contenedor.append(vacio);
    return;
  }

  const maximo = Math.max(...items.map((item) => item.valor), 1);

  for (const item of items) {
    contenedor.append(
      crearBarra({
        etiqueta: item.etiqueta,
        valor: item.valor,
        maximo,
        sufijo
      })
    );
  }
}

function pintarMetricas(metricas) {
  const valores = {
    'metrica-total': metricas.total,
    'metrica-abiertos': metricas.por_estatus.abierto,
    'metrica-resueltos': metricas.por_estatus.resuelto,
    'metrica-vencidos': metricas.vencidos
  };

  for (const [id, valor] of Object.entries(valores)) {
    document.getElementById(id).textContent = String(valor);
  }

  pintarBarras(
    graficaEstatus,
    Object.entries(metricas.por_estatus).map(([estatus, valor]) => ({
      etiqueta: ETIQUETAS_ESTADO[estatus] ?? estatus,
      valor
    }))
  );

  pintarBarras(
    graficaCategorias,
    metricas.por_categoria.map((fila) => ({
      etiqueta: fila.categoria,
      valor: fila.total
    }))
  );

  pintarBarras(
    graficaColonias,
    metricas.por_colonia.map((fila) => ({
      etiqueta: fila.colonia,
      valor: fila.total
    }))
  );
}

async function cargarMetricas() {
  const datos = await api('/api/admin/metricas');
  pintarMetricas(datos.data);
}

async function cargarCategorias() {
  const datos = await api('/api/categorias');
  const esAdmin = usuarioActual.rol === 'admin';
  categoriasLista.textContent = '';

  for (const categoria of datos.data.categorias) {
    const fila = document.createElement('tr');
    const nombre = document.createElement('td');
    nombre.textContent = categoria.nombre;

    const tiempo = document.createElement('td');
    const accion = document.createElement('td');

    if (esAdmin) {
      const entrada = document.createElement('input');
      entrada.type = 'number';
      entrada.min = '1';
      entrada.max = '8760';
      entrada.step = '1';
      entrada.value = String(categoria.tiempo_max_horas);
      entrada.className = 'entrada-tabla';
      entrada.setAttribute(
        'aria-label',
        `Tiempo máximo de ${categoria.nombre} en horas`
      );
      tiempo.append(entrada);

      const boton = document.createElement('button');
      boton.type = 'button';
      boton.className = 'btn btn--secundario btn--chico';
      boton.textContent = 'Guardar';
      boton.addEventListener('click', () =>
        guardarTiempo(categoria, entrada, boton)
      );
      accion.append(boton);
    } else {
      tiempo.textContent = `${categoria.tiempo_max_horas} h`;
      accion.textContent = '—';
    }

    fila.append(nombre, tiempo, accion);
    categoriasLista.append(fila);
  }
}

async function guardarTiempo(categoria, entrada, boton) {
  const valor = Number.parseInt(entrada.value, 10);

  if (!Number.isInteger(valor) || valor < 1 || valor > 8760) {
    mostrarAviso(
      aviso,
      'El tiempo máximo debe ser un entero entre 1 y 8760 horas.'
    );
    entrada.focus();
    return;
  }

  boton.disabled = true;
  boton.textContent = 'Guardando…';

  try {
    await api(`/api/categorias/${categoria.id}`, {
      metodo: 'PUT',
      cuerpo: { tiempo_max_horas: valor }
    });
    mostrarAviso(
      aviso,
      `El tiempo máximo de ${categoria.nombre} quedó en ${valor} horas.`,
      'exito'
    );
  } catch (error) {
    mostrarAviso(aviso, error.message);
  } finally {
    boton.disabled = false;
    boton.textContent = 'Guardar';
  }
}

const cargaInicial = Promise.all([cargarMetricas(), cargarCategorias()]);
usuarioActual = await iniciarPanel({ avisoId: 'aviso' });

if (usuarioActual) {
  if (!['supervisor', 'admin'].includes(usuarioActual.rol)) {
    window.location.replace('/app.html');
  } else {
    try {
      ocultarAviso(aviso);
      await cargaInicial;
    } catch (error) {
      mostrarAviso(
        aviso,
        error.message ?? 'No pudimos cargar las métricas.'
      );
    }
  }
}
