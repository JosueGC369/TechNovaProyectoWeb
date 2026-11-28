import './sidebar.js';
import { api } from './api.js';
import { iniciarPanel } from './panel.js';
import { etiquetaRol, mostrarAviso, ocultarAviso } from './ui.js';
import { crearBadge, crearCelda, formatearFecha } from './reportes-ui.js';

const aviso = document.getElementById('aviso');
const formFiltros = document.getElementById('form-filtros');
const busqueda = document.getElementById('busqueda');
const filtroRol = document.getElementById('filtro-rol');
const filtroEstado = document.getElementById('filtro-estado');
const contador = document.getElementById('contador-resultados');
const cargando = document.getElementById('cargando');
const tablaEnvoltura = document.getElementById('tabla-envoltura');
const filas = document.getElementById('filas-usuarios');
const vacio = document.getElementById('vacio');
const paginacion = document.getElementById('paginacion');
const paginacionInfo = document.getElementById('paginacion-info');
const btnAnterior = document.getElementById('btn-anterior');
const btnSiguiente = document.getElementById('btn-siguiente');

const panel = document.getElementById('panel-usuario');
const panelNombre = document.getElementById('panel-usuario-nombre');
const panelCorreo = document.getElementById('panel-usuario-correo');
const selectRol = document.getElementById('select-rol');
const selectEstado = document.getElementById('select-estado');
const btnGuardar = document.getElementById('btn-guardar-usuario');
const btnSuspender = document.getElementById('btn-suspender-usuario');
const bajaConfirmacion = document.getElementById('baja-confirmacion');
const ayudaRol = document.getElementById('ayuda-rol');
const ayudaEstado = document.getElementById('ayuda-estado');

const estado = { page: 1, q: '', rol: '', estado: '' };
let total = 0;
let paginas = 1;
let limite = 20;
let cargandoLista = false;
let usuarioActual = null;
let seleccionado = null;

function leerUrl() {
  const parametros = new URLSearchParams(window.location.search);
  const page = Number.parseInt(parametros.get('page') ?? '1', 10);

  estado.page = Number.isInteger(page) && page > 0 ? page : 1;
  estado.q = (parametros.get('q') ?? '').trim().slice(0, 150);
  estado.rol = ['ciudadano', 'supervisor', 'admin'].includes(
    parametros.get('rol')
  )
    ? parametros.get('rol')
    : '';
  estado.estado = ['pendiente', 'activo', 'suspendido'].includes(
    parametros.get('estado')
  )
    ? parametros.get('estado')
    : '';
}

function escribirUrl() {
  const parametros = new URLSearchParams();

  if (estado.page > 1) parametros.set('page', String(estado.page));
  if (estado.q) parametros.set('q', estado.q);
  if (estado.rol) parametros.set('rol', estado.rol);
  if (estado.estado) parametros.set('estado', estado.estado);

  const consulta = parametros.toString();
  window.history.replaceState(
    null,
    '',
    `${window.location.pathname}${consulta ? `?${consulta}` : ''}`
  );
}

function rutaListado() {
  const parametros = new URLSearchParams({
    page: String(estado.page),
    limit: String(limite)
  });

  if (estado.q) parametros.set('q', estado.q);
  if (estado.rol) parametros.set('rol', estado.rol);
  if (estado.estado) parametros.set('estado', estado.estado);

  return `/api/admin/usuarios?${parametros.toString()}`;
}

function alternarCarga(activa) {
  cargando.hidden = !activa;
  if (activa) {
    tablaEnvoltura.hidden = true;
    vacio.hidden = true;
    paginacion.hidden = true;
  }
}

function claseRol(rol) {
  return rol === 'admin'
    ? 'badge--teal'
    : rol === 'supervisor'
      ? 'badge--azul'
      : '';
}

function claseEstado(valor) {
  return valor === 'activo'
    ? 'badge--teal'
    : valor === 'pendiente'
      ? 'badge--ambar'
      : 'badge--rojo';
}

function etiquetaEstado(valor) {
  return valor === 'activo'
    ? 'Activo'
    : valor === 'pendiente'
      ? 'Pendiente'
      : 'Suspendido';
}

function pintarFilas(usuarios) {
  filas.textContent = '';

  for (const usuario of usuarios) {
    const fila = document.createElement('tr');
    const esActual = Number(usuario.id) === Number(usuarioActual.id);

    const nombre = document.createElement('div');
    nombre.className = 'celda-titulo';
    nombre.textContent = usuario.nombre;

    const correo = document.createElement('span');
    correo.className = 'celda-titulo__nota';
    correo.textContent = esActual
      ? `${usuario.correo} · Tu cuenta`
      : usuario.correo;
    nombre.append(correo);

    const verificado = crearBadge(
      usuario.correo_verificado ? 'Sí' : 'No',
      usuario.correo_verificado ? 'badge--teal' : 'badge--ambar'
    );

    const accion = document.createElement('button');
    accion.type = 'button';
    accion.className = 'btn btn--secundario btn--chico';
    accion.textContent = 'Editar';
    accion.addEventListener('click', () => abrirPanel(usuario));

    fila.append(
      crearCelda(nombre),
      crearCelda(crearBadge(etiquetaRol(usuario.rol), claseRol(usuario.rol))),
      crearCelda(
        crearBadge(etiquetaEstado(usuario.estado), claseEstado(usuario.estado))
      ),
      crearCelda(verificado),
      crearCelda(formatearFecha(usuario.fecha_creacion)),
      crearCelda(accion)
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
    total === 1 ? 'usuario' : 'usuarios'
  }.`;
  btnAnterior.disabled = estado.page <= 1;
  btnSiguiente.disabled = estado.page >= paginas;
}

function abrirPanel(usuario) {
  seleccionado = usuario;
  panel.hidden = false;
  bajaConfirmacion.hidden = true;
  panelNombre.textContent = usuario.nombre;
  panelCorreo.textContent = usuario.correo;
  selectRol.value = usuario.rol;
  selectEstado.value = usuario.estado;

  const esActual = Number(usuario.id) === Number(usuarioActual.id);
  btnGuardar.disabled = esActual;
  btnSuspender.disabled = esActual || usuario.estado === 'suspendido';
  ayudaRol.textContent = esActual
    ? 'No puedes cambiar el rol de tu propia cuenta.'
    : 'El rol define los módulos a los que puede entrar.';
  ayudaEstado.textContent = esActual
    ? 'No puedes cambiar el estado de tu propia cuenta.'
    : 'Una cuenta suspendida no puede iniciar sesión.';

  panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function cerrarPanel() {
  panel.hidden = true;
  bajaConfirmacion.hidden = true;
  seleccionado = null;
}

async function guardarCambios() {
  if (!seleccionado) return;

  const cambios = [];
  if (selectRol.value !== seleccionado.rol) {
    cambios.push(
      api(`/api/admin/usuarios/${seleccionado.id}/rol`, {
        metodo: 'PATCH',
        cuerpo: { rol: selectRol.value }
      })
    );
  }
  if (selectEstado.value !== seleccionado.estado) {
    cambios.push(
      api(`/api/admin/usuarios/${seleccionado.id}/estado`, {
        metodo: 'PATCH',
        cuerpo: { estado: selectEstado.value }
      })
    );
  }

  if (cambios.length === 0) {
    mostrarAviso(aviso, 'No hay cambios por guardar.', 'info');
    return;
  }

  btnGuardar.disabled = true;
  btnGuardar.textContent = 'Guardando…';

  try {
    await Promise.all(cambios);
    const nombre = seleccionado.nombre;
    cerrarPanel();
    await cargar();
    mostrarAviso(aviso, `La cuenta de ${nombre} quedó actualizada.`, 'exito');
  } catch (error) {
    mostrarAviso(aviso, error.message);
  } finally {
    btnGuardar.disabled = false;
    btnGuardar.textContent = 'Guardar cambios';
  }
}

async function confirmarBaja() {
  if (!seleccionado) return;

  const boton = document.getElementById('btn-confirmar-baja');
  boton.disabled = true;
  boton.textContent = 'Suspendiendo…';

  try {
    await api(`/api/admin/usuarios/${seleccionado.id}`, {
      metodo: 'DELETE'
    });

    const nombre = seleccionado.nombre;
    cerrarPanel();
    await cargar();
    mostrarAviso(aviso, `La cuenta de ${nombre} quedó suspendida.`, 'exito');
  } catch (error) {
    mostrarAviso(aviso, error.message);
  } finally {
    boton.disabled = false;
    boton.textContent = 'Sí, suspender cuenta';
  }
}

async function cargar() {
  if (cargandoLista) return;
  cargandoLista = true;
  ocultarAviso(aviso);
  alternarCarga(true);
  contador.textContent = 'Cargando usuarios…';

  try {
    const respuesta = await api(rutaListado());
    const usuarios = respuesta.data.usuarios;
    total = respuesta.meta?.total ?? usuarios.length;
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
      total === 1 ? 'usuario encontrado' : 'usuarios encontrados'
    }.`;

    if (usuarios.length === 0) {
      vacio.hidden = false;
      pintarPaginacion();
      return;
    }

    pintarFilas(usuarios);
    tablaEnvoltura.hidden = false;
    vacio.hidden = true;
    pintarPaginacion();
  } catch (error) {
    alternarCarga(false);
    contador.textContent = 'No pudimos cargar los usuarios.';
    vacio.hidden = true;
    mostrarAviso(
      aviso,
      error.message ?? 'No pudimos cargar los usuarios. Inténtalo de nuevo.'
    );
  } finally {
    cargandoLista = false;
  }
}

function aplicarFiltros() {
  estado.q = busqueda.value.trim().slice(0, 150);
  estado.rol = filtroRol.value;
  estado.estado = filtroEstado.value;
  estado.page = 1;
  escribirUrl();
  cargar();
}

formFiltros.addEventListener('submit', (evento) => {
  evento.preventDefault();
  aplicarFiltros();
});

filtroRol.addEventListener('change', aplicarFiltros);
filtroEstado.addEventListener('change', aplicarFiltros);

document.getElementById('btn-limpiar').addEventListener('click', () => {
  busqueda.value = '';
  filtroRol.value = '';
  filtroEstado.value = '';
  estado.q = '';
  estado.rol = '';
  estado.estado = '';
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

btnGuardar.addEventListener('click', guardarCambios);
btnSuspender.addEventListener('click', () => {
  bajaConfirmacion.hidden = false;
});
document
  .getElementById('btn-cancelar-baja')
  .addEventListener('click', () => {
    bajaConfirmacion.hidden = true;
  });
document
  .getElementById('btn-confirmar-baja')
  .addEventListener('click', confirmarBaja);
document
  .getElementById('btn-cerrar-usuario')
  .addEventListener('click', cerrarPanel);

usuarioActual = await iniciarPanel({ avisoId: 'aviso' });

if (usuarioActual) {
  if (usuarioActual.rol !== 'admin') {
    window.location.replace(
      usuarioActual.rol === 'ciudadano' ? '/app.html' : '/admin.html'
    );
  } else {
    leerUrl();
    busqueda.value = estado.q;
    filtroRol.value = estado.rol;
    filtroEstado.value = estado.estado;
    await cargar();
  }
}
