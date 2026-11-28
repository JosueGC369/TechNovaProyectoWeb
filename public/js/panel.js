import { api } from './api.js';
import { iniciales, etiquetaRol, mostrarAviso } from './ui.js';

function configurarMenu(sidebar, velo, botonMenu) {
  if (!sidebar || !botonMenu) return;

  const abrir = () => {
    sidebar.classList.add('sidebar--abierto');
    velo?.classList.add('velo--visible');
    botonMenu.setAttribute('aria-expanded', 'true');
    botonMenu.setAttribute('aria-label', 'Cerrar menú');
    sidebar.querySelector('a')?.focus();
  };

  const cerrar = () => {
    sidebar.classList.remove('sidebar--abierto');
    velo?.classList.remove('velo--visible');
    botonMenu.setAttribute('aria-expanded', 'false');
    botonMenu.setAttribute('aria-label', 'Abrir menú');
  };

  botonMenu.addEventListener('click', () => {
    if (sidebar.classList.contains('sidebar--abierto')) cerrar();
    else abrir();
  });

  velo?.addEventListener('click', cerrar);

  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') cerrar();
  });

  sidebar.querySelectorAll('a').forEach((enlace) => {
    enlace.addEventListener('click', cerrar);
  });
}

function marcarPaginaActual() {
  const pagina = document.body.dataset.pagina;
  if (!pagina) return;

  document.querySelectorAll('.sidebar__enlace[data-pagina]').forEach((enlace) => {
    if (enlace.dataset.pagina !== pagina) return;
    enlace.classList.add('sidebar__enlace--activo');
    enlace.setAttribute('aria-current', 'page');
  });
}

function aplicarUsuario(usuario) {
  const inicialesEl = document.getElementById('usuario-iniciales');
  const nombreEl = document.getElementById('usuario-nombre');
  const rolEl = document.getElementById('usuario-rol');
  const saludoEl = document.getElementById('saludo-nombre');

  if (inicialesEl) inicialesEl.textContent = iniciales(usuario.nombre);
  if (nombreEl) nombreEl.textContent = usuario.nombre;
  if (rolEl) rolEl.textContent = etiquetaRol(usuario.rol);
  if (saludoEl) {
    saludoEl.textContent = usuario.nombre.split(/\s+/)[0] ?? usuario.nombre;
  }

  document.querySelectorAll('[data-roles]').forEach((elemento) => {
    const permitidos = elemento.dataset.roles.split(/\s+/);
    elemento.hidden = !permitidos.includes(usuario.rol);
  });

  document.querySelectorAll('[data-solo-ciudadano]').forEach((elemento) => {
    elemento.hidden = usuario.rol !== 'ciudadano';
  });

  document.querySelectorAll('[data-solo-staff]').forEach((elemento) => {
    elemento.hidden = usuario.rol === 'ciudadano';
  });

  const inicio = usuario.rol === 'ciudadano' ? '/app.html' : '/admin.html';
  document.querySelectorAll('[data-inicio]').forEach((elemento) => {
    elemento.href = inicio;
  });
}

async function cargarContadorNotificaciones() {
  const badge = document.querySelector('[data-contador-notificaciones]');
  if (!badge) return;

  try {
    const datos = await api('/api/notificaciones?leidas=false');
    const total = datos.data.no_leidas;

    if (total > 0) {
      badge.textContent = total > 9 ? '9+' : String(total);
      badge.hidden = false;
    }
  } catch {
  }
}

export async function iniciarPanel({ avisoId = 'aviso' } = {}) {
  const sidebar = document.getElementById('sidebar');
  const velo = document.getElementById('velo');
  const botonMenu = document.getElementById('boton-menu');
  const botonSalir = document.getElementById('btn-logout');
  const aviso = document.getElementById(avisoId);

  configurarMenu(sidebar, velo, botonMenu);
  marcarPaginaActual();

  botonSalir?.addEventListener('click', async () => {
    botonSalir.disabled = true;

    try {
      await api('/api/auth/logout', { metodo: 'POST' });
    } catch {
    }

    window.location.replace('/login.html');
  });

  try {
    const datos = await api('/api/auth/me');
    const usuario = datos.data.usuario;
    aplicarUsuario(usuario);
    document.dispatchEvent(
      new CustomEvent('usuario-listo', { detail: { usuario } })
    );
    cargarContadorNotificaciones();
    return usuario;
  } catch (error) {
    if (error.estado === 401) {
      const next = `${window.location.pathname}${window.location.search}`;
      window.location.replace(`/login.html?next=${encodeURIComponent(next)}`);
      return null;
    }

    mostrarAviso(
      aviso,
      error.message ?? 'No pudimos cargar tu cuenta. Recarga la página.'
    );
    return null;
  }
}
