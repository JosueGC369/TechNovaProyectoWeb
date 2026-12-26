import { api } from './api.js';
import { iniciarPanel } from './panel.js';
import {
  bloquearBoton,
  restaurarBoton,
  limpiarErrores,
  marcarError,
  mostrarAviso,
  mostrarErrores,
  ocultarAviso
} from './ui.js';
import { etiquetaEstatus } from './reportes-ui.js';

const form = document.getElementById('form-reporte');
const aviso = document.getElementById('aviso');
const btnEnviar = document.getElementById('btn-enviar');
const btnUbicacion = document.getElementById('btn-ubicacion');
const estadoUbicacion = document.getElementById('ubicacion-estado');
const inputFotos = document.getElementById('fotos');
const fotosPreview = document.getElementById('fotos-preview');
const fotosEstado = document.getElementById('fotos-estado');
const errorFotos = document.getElementById('error-fotos');
const seccionDuplicados = document.getElementById('seccion-duplicados');
const listaDuplicados = document.getElementById('duplicados-lista');
const textoDuplicados = document.getElementById('duplicados-texto');
const btnForzar = document.getElementById('btn-forzar');
const btnDescartarDuplicados = document.getElementById('btn-descartar-duplicados');
const exito = document.getElementById('exito');

const MAX_FOTOS = 3;
const MAX_BYTES = 5 * 1024 * 1024;
const MAX_BYTES_ENTRADA = 20 * 1024 * 1024;
const MAX_BYTES_TOTAL = 3.8 * 1024 * 1024;
const OBJETIVO_BYTES = 1.1 * 1024 * 1024;
const MAX_LADO = 1600;
const TIPOS = new Set(['image/jpeg', 'image/png', 'image/webp']);

const archivos = [];
const urls = new Map();
const tocados = new Set();
let categoriasListas = false;
let enviando = false;
let procesandoFotos = false;

function valor(id) {
  return document.getElementById(id)?.value ?? '';
}

function validarCampo(campo) {
  const texto = valor(campo).trim();
  let mensaje = '';

  if (campo === 'titulo') {
    if (texto.length < 5 || texto.length > 150) {
      mensaje = 'El título debe tener entre 5 y 150 caracteres.';
    }
  } else if (campo === 'descripcion') {
    if (texto.length < 10 || texto.length > 5000) {
      mensaje = 'La descripción debe tener entre 10 y 5000 caracteres.';
    }
  } else if (campo === 'id_categoria') {
    if (!/^\d+$/.test(texto)) mensaje = 'Selecciona una categoría.';
  } else if (campo === 'nivel_riesgo') {
    if (!['bajo', 'medio', 'alto'].includes(texto)) {
      mensaje = 'Selecciona un nivel de riesgo.';
    }
  } else if (campo === 'latitud') {
    const numero = Number(texto);
    if (texto === '' || !Number.isFinite(numero) || numero < -90 || numero > 90) {
      mensaje = 'La latitud debe estar entre -90 y 90.';
    }
  } else if (campo === 'longitud') {
    const numero = Number(texto);
    if (
      texto === '' ||
      !Number.isFinite(numero) ||
      numero < -180 ||
      numero > 180
    ) {
      mensaje = 'La longitud debe estar entre -180 y 180.';
    }
  } else if (campo === 'colonia') {
    if (texto.length > 100) mensaje = 'Máximo 100 caracteres.';
  } else if (campo === 'codigo_postal') {
    if (texto && !/^\d{5}$/.test(texto)) {
      mensaje = 'El código postal debe tener exactamente 5 dígitos.';
    }
  } else if (campo === 'direccion_aproximada') {
    if (texto.length > 255) mensaje = 'Máximo 255 caracteres.';
  }

  const contenedor = form.querySelector(`[data-campo="${campo}"]`);

  if (mensaje) {
    marcarError(form, campo, mensaje);
    return false;
  }

  if (contenedor) {
    contenedor.classList.remove('campo--error');
    contenedor.querySelector('input, select, textarea')?.removeAttribute('aria-invalid');
  }
  const salida = form.querySelector(`[data-error="${campo}"]`);
  if (salida) salida.textContent = '';
  return true;
}

const CAMPOS = [
  'titulo',
  'descripcion',
  'id_categoria',
  'nivel_riesgo',
  'latitud',
  'longitud',
  'colonia',
  'codigo_postal',
  'direccion_aproximada'
];

function validarFormulario() {
  let primeroInvalido = null;

  for (const campo of CAMPOS) {
    if (!validarCampo(campo) && !primeroInvalido) primeroInvalido = campo;
  }

  if (primeroInvalido) {
    const control = form.querySelector(`[data-campo="${primeroInvalido}"] input, [data-campo="${primeroInvalido}"] select, [data-campo="${primeroInvalido}"] textarea`);
    control?.focus();
    mostrarAviso(aviso, 'Revisa los campos marcados antes de publicar.');
    return false;
  }

  return true;
}

function conectarValidacion() {
  for (const campo of CAMPOS) {
    const control = document.getElementById(campo);
    if (!control) continue;

    control.addEventListener('blur', () => {
      tocados.add(campo);
      validarCampo(campo);
    });

    control.addEventListener('input', () => {
      if (tocados.has(campo)) validarCampo(campo);
    });

    control.addEventListener('change', () => {
      if (tocados.has(campo)) validarCampo(campo);
    });
  }

}

async function cargarCategorias() {
  const select = document.getElementById('id_categoria');

  try {
    const datos = await api('/api/categorias');
    const categorias = datos.data.categorias;

    select.textContent = '';

    const inicial = document.createElement('option');
    inicial.value = '';
    inicial.textContent = 'Selecciona una categoría';
    select.append(inicial);

    for (const categoria of categorias) {
      const opcion = document.createElement('option');
      opcion.value = String(categoria.id);
      opcion.textContent = categoria.nombre;
      select.append(opcion);
    }

    select.disabled = false;
    categoriasListas = true;
  } catch (error) {
    select.textContent = '';
    const opcion = document.createElement('option');
    opcion.value = '';
    opcion.textContent = 'No pudimos cargar las categorías';
    select.append(opcion);
    select.disabled = true;

    mostrarAviso(
      aviso,
      error.message ??
        'No pudimos cargar las categorías. Recarga la página para intentarlo de nuevo.'
    );
  }
}

function usarUbicacion() {
  if (!('geolocation' in navigator)) {
    estadoUbicacion.textContent = 'Tu navegador no permite obtener la ubicación.';
    estadoUbicacion.classList.add('ubicacion-acciones__estado--ok');
    return;
  }

  btnUbicacion.disabled = true;
  estadoUbicacion.textContent = 'Obteniendo tu ubicación…';
  estadoUbicacion.classList.remove('ubicacion-acciones__estado--ok');

  navigator.geolocation.getCurrentPosition(
    (posicion) => {
      document.getElementById('latitud').value =
        posicion.coords.latitude.toFixed(8);
      document.getElementById('longitud').value =
        posicion.coords.longitude.toFixed(8);

      const precision = Math.round(posicion.coords.accuracy);
      estadoUbicacion.textContent = `Ubicación lista (precisión aproximada de ${precision} m).`;
      estadoUbicacion.classList.add('ubicacion-acciones__estado--ok');
      btnUbicacion.disabled = false;

      validarCampo('latitud');
      validarCampo('longitud');
    },
    (error) => {
      const mensajes = {
        1: 'No diste permiso de ubicación. Puedes escribir las coordenadas a mano.',
        2: 'No pudimos determinar tu ubicación. Escribe las coordenadas a mano.',
        3: 'La ubicación tardó demasiado. Inténtalo de nuevo o escribe las coordenadas.'
      };

      estadoUbicacion.textContent = mensajes[error.code] ?? mensajes[2];
      estadoUbicacion.classList.remove('ubicacion-acciones__estado--ok');
      btnUbicacion.disabled = false;
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
  );
}

function revocar(url) {
  URL.revokeObjectURL(url);
  urls.delete(url);
}

function renderFotos() {
  fotosPreview.textContent = '';

  for (const [indice, archivo] of archivos.entries()) {
    if (!urls.has(archivo)) urls.set(archivo, URL.createObjectURL(archivo));
    const url = urls.get(archivo);

    const figura = document.createElement('figure');
    figura.className = 'foto-preview';

    const imagen = document.createElement('img');
    imagen.src = url;
    imagen.alt = `Vista previa de ${archivo.name}`;
    imagen.loading = 'lazy';

    const pie = document.createElement('figcaption');
    pie.textContent = archivo.name;

    const quitar = document.createElement('button');
    quitar.type = 'button';
    quitar.className = 'foto-preview__quitar';
    quitar.setAttribute('aria-label', `Quitar ${archivo.name}`);
    quitar.textContent = '×';
    quitar.addEventListener('click', () => {
      revocar(archivo);
      archivos.splice(indice, 1);
      renderFotos();
    });

    figura.append(imagen, pie, quitar);
    fotosPreview.append(figura);
  }

  fotosEstado.textContent =
    archivos.length === 0
      ? 'Aún no has seleccionado fotos.'
      : `${archivos.length} de ${MAX_FOTOS} fotos seleccionadas.`;
}

function nombreJpg(nombre) {
  return `${nombre.replace(/\.[^.]+$/, '')}.jpg`;
}

async function comprimirImagen(archivo) {
  if (archivo.size <= OBJETIVO_BYTES) return archivo;

  try {
    const mapa = await createImageBitmap(archivo);
    let lado = MAX_LADO;
    let calidad = 0.82;
    let resultado = null;

    for (let intento = 0; intento < 6; intento += 1) {
      const escala = Math.min(1, lado / Math.max(mapa.width, mapa.height));
      const ancho = Math.max(1, Math.round(mapa.width * escala));
      const alto = Math.max(1, Math.round(mapa.height * escala));
      const lienzo = document.createElement('canvas');
      lienzo.width = ancho;
      lienzo.height = alto;

      const contexto = lienzo.getContext('2d');
      if (!contexto) break;

      contexto.drawImage(mapa, 0, 0, ancho, alto);
      const reducida = await new Promise((resolver) =>
        lienzo.toBlob(resolver, 'image/jpeg', calidad)
      );

      if (!reducida) break;
      resultado = reducida;
      if (reducida.size <= OBJETIVO_BYTES) break;

      calidad = Math.max(0.4, calidad - 0.1);
      lado = Math.round(lado * 0.85);
    }

    mapa.close?.();

    if (!resultado || resultado.size >= archivo.size) return archivo;

    return new File([resultado], nombreJpg(archivo.name), {
      type: 'image/jpeg',
      lastModified: Date.now()
    });
  } catch {
    return archivo;
  }
}

async function agregarFotos(lista) {
  if (procesandoFotos) return;

  procesandoFotos = true;
  inputFotos.disabled = true;
  errorFotos.textContent = '';
  fotosEstado.textContent = 'Preparando fotos…';
  const rechazadas = [];

  try {
    for (const original of lista) {
      if (archivos.length >= MAX_FOTOS) {
        rechazadas.push(`${original.name}: supera el máximo de ${MAX_FOTOS} fotos.`);
        continue;
      }

      if (!TIPOS.has(original.type)) {
        rechazadas.push(`${original.name}: solo se permiten JPG, PNG o WebP.`);
        continue;
      }

      if (original.size > MAX_BYTES_ENTRADA) {
        rechazadas.push(`${original.name}: supera los 20 MB.`);
        continue;
      }

      const archivo = await comprimirImagen(original);

      if (archivo.size > MAX_BYTES) {
        rechazadas.push(`${original.name}: no se pudo reducir por debajo de 5 MB.`);
        continue;
      }

      const totalActual = archivos.reduce((suma, foto) => suma + foto.size, 0);

      if (totalActual + archivo.size > MAX_BYTES_TOTAL) {
        rechazadas.push(
          `${original.name}: las fotos suman demasiado peso. Elige imágenes más ligeras.`
        );
        continue;
      }

      archivos.push(archivo);
    }
  } finally {
    procesandoFotos = false;
    inputFotos.disabled = false;
    inputFotos.value = '';
    renderFotos();
  }

  if (rechazadas.length > 0) {
    errorFotos.textContent = rechazadas.join(' ');
  }
}

function mostrarExito(datos) {
  form.hidden = true;
  seccionDuplicados.hidden = true;
  exito.hidden = false;

  document.getElementById('exito-folio').textContent = datos.folio;
  document.getElementById('exito-enlace').value = datos.url_publica;
  document.getElementById('exito-ver').href = `/reporte.html?id=${datos.id}`;

  exito.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function construirFormData({ forzar }) {
  const datos = new FormData(form);
  datos.delete('fotos');

  for (const archivo of archivos) {
    datos.append('fotos', archivo, archivo.name);
  }

  if (forzar) datos.append('forzar', 'true');
  return datos;
}

async function enviar({ forzar = false } = {}) {
  if (enviando) return;

  ocultarAviso(aviso);
  limpiarErrores(form);
  errorFotos.textContent = '';

  if (!categoriasListas) {
    mostrarAviso(
      aviso,
      'Las categorías aún no están disponibles. Recarga la página para intentarlo de nuevo.'
    );
    return;
  }

  if (!validarFormulario()) return;

  enviando = true;
  bloquearBoton(btnEnviar, 'Enviando…');

  try {
    const respuesta = await api('/api/reportes', {
      metodo: 'POST',
      cuerpo: construirFormData({ forzar })
    });

    mostrarExito(respuesta.data);
  } catch (error) {
    if (error.codigo === 'POSSIBLE_DUPLICATE') {
      mostrarDuplicados(error.detalles);
    } else if (error.codigo === 'VALIDATION_ERROR') {
      mostrarErrores(form, error.detalles);
    }

    mostrarAviso(aviso, error.message);
  } finally {
    enviando = false;
    restaurarBoton(btnEnviar);
  }
}

function mostrarDuplicados(detalles) {
  const candidatos = detalles?.candidatos ?? [];
  const radio = detalles?.radio_m ?? 30;

  listaDuplicados.textContent = '';
  textoDuplicados.textContent = `Encontramos ${candidatos.length} ${
    candidatos.length === 1 ? 'reporte abierto' : 'reportes abiertos'
  } de la misma categoría a menos de ${radio} metros. Revisa si alguno es el mismo problema.`;

  for (const candidato of candidatos) {
    const fila = document.createElement('div');
    fila.className = 'duplicado';

    const datos = document.createElement('div');
    datos.className = 'duplicado__datos';

    const titulo = document.createElement('strong');
    titulo.textContent = `${candidato.folio} · ${candidato.titulo}`;

    const detalle = document.createElement('span');
    detalle.textContent = `${Math.round(candidato.distancia_m)} m de distancia · Estatus: ${etiquetaEstatus(candidato.estatus)}`;

    datos.append(titulo, detalle);

    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'btn btn--secundario btn--chico';
    boton.textContent = 'También me afecta';
    boton.addEventListener('click', () => confirmarCandidato(candidato, boton));

    fila.append(datos, boton);
    listaDuplicados.append(fila);
  }

  seccionDuplicados.hidden = false;
  seccionDuplicados.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

async function confirmarCandidato(candidato, boton) {
  boton.disabled = true;
  boton.textContent = 'Confirmando…';

  try {
    const respuesta = await api(
      `/api/reportes/${candidato.id}/confirmar`,
      { metodo: 'POST' }
    );

    boton.textContent = 'Confirmado ✓';
    boton.className = 'btn btn--primario btn--chico';
    const total = respuesta.data.confirmaciones;
    mostrarAviso(
      aviso,
      `${respuesta.data.mensaje} El ${candidato.folio} ya suma ${total} ${
        total === 1 ? 'confirmación' : 'confirmaciones'
      }.`,
      'exito'
    );
  } catch (error) {
    boton.disabled = false;
    boton.textContent = 'También me afecta';

    if (error.codigo === 'ALREADY_CONFIRMED') {
      boton.textContent = 'Ya confirmado';
      boton.disabled = true;
    }

    mostrarAviso(aviso, error.message);
  }
}

async function copiarEnlace() {
  const entrada = document.getElementById('exito-enlace');
  const boton = document.getElementById('exito-copiar');

  try {
    await navigator.clipboard.writeText(entrada.value);
    boton.textContent = '¡Copiado!';
  } catch {
    entrada.select();
    document.execCommand('copy');
    boton.textContent = '¡Copiado!';
  }

  setTimeout(() => {
    boton.textContent = 'Copiar enlace';
  }, 2200);
}

form.addEventListener('submit', (evento) => {
  evento.preventDefault();
  enviar();
});

btnForzar.addEventListener('click', () => enviar({ forzar: true }));

btnDescartarDuplicados.addEventListener('click', () => {
  seccionDuplicados.hidden = true;
  document.getElementById('titulo').focus();
});

btnUbicacion.addEventListener('click', usarUbicacion);

inputFotos.addEventListener('change', () => {
  agregarFotos(Array.from(inputFotos.files ?? []));
});

document.getElementById('exito-copiar').addEventListener('click', copiarEnlace);

window.addEventListener('beforeunload', () => {
  for (const url of urls.values()) URL.revokeObjectURL(url);
});

const cargaInicial = cargarCategorias();
const usuario = await iniciarPanel({ avisoId: 'aviso' });

if (usuario) {
  if (usuario.rol !== 'ciudadano') {
    window.location.replace('/admin.html');
  } else {
    conectarValidacion();
    await cargaInicial;
  }
}
