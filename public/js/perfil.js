import './sidebar.js';
import { api } from './api.js';
import { iniciarPanel } from './panel.js';
import {
  actualizarRequisitos,
  configurarOjos,
  etiquetaRol,
  limpiarErrores,
  marcarError,
  mostrarAviso,
  ocultarAviso,
  reglasPassword
} from './ui.js';
import { formatearFecha } from './reportes-ui.js';

const aviso = document.getElementById('aviso');
const form = document.getElementById('form-password');
const actual = document.getElementById('password-actual');
const nueva = document.getElementById('password-nueva');
const confirmacion = document.getElementById('password-confirmacion');
const requisitos = document.getElementById('requisitos-password');
const btnPassword = document.getElementById('btn-password');
const btnDescargar = document.getElementById('btn-descargar');
const btnCerrarSesion = document.getElementById('btn-cerrar-sesion');

let usuarioActual = null;

function pintarPerfil(usuario) {
  document.getElementById('perfil-nombre').textContent = usuario.nombre;
  document.getElementById('perfil-correo').textContent = usuario.correo;
  document.getElementById('perfil-rol').textContent = etiquetaRol(usuario.rol);
  document.getElementById('perfil-fecha').textContent = formatearFecha(
    usuario.fecha_creacion,
    { conHora: true }
  );

  const verificado = document.getElementById('perfil-verificado');
  verificado.textContent = usuario.correo_verificado
    ? 'Sí, verificado'
    : 'Pendiente de verificar';

  const estado = document.getElementById('perfil-estado');
  const activo = usuario.estado === 'activo';
  estado.textContent = activo ? 'Activa' : usuario.estado;
  estado.className = `badge ${activo ? 'badge--teal' : 'badge--ambar'}`;
}

function validarFormulario() {
  limpiarErrores(form);
  ocultarAviso(aviso);
  let valido = true;

  if (!actual.value) {
    marcarError(form, 'password_actual', 'Escribe tu contraseña actual.');
    valido = false;
  }

  const reglas = reglasPassword(nueva.value);
  const falla = Object.entries(reglas).find(([, cumple]) => !cumple);

  if (falla) {
    marcarError(
      form,
      'password_nueva',
      'La contraseña nueva no cumple todos los requisitos.'
    );
    valido = false;
  } else if (nueva.value === actual.value) {
    marcarError(
      form,
      'password_nueva',
      'La contraseña nueva debe ser distinta de la actual.'
    );
    valido = false;
  }

  if (confirmacion.value !== nueva.value) {
    marcarError(
      form,
      'password_confirmacion',
      'Las contraseñas nuevas no coinciden.'
    );
    valido = false;
  }

  return valido;
}

form.addEventListener('submit', async (evento) => {
  evento.preventDefault();

  if (!validarFormulario()) return;

  btnPassword.disabled = true;
  btnPassword.textContent = 'Actualizando…';

  try {
    await api('/api/auth/cambiar-password', {
      metodo: 'POST',
      cuerpo: {
        password_actual: actual.value,
        password_nueva: nueva.value
      }
    });

    form.reset();
    actualizarRequisitos('', requisitos);
    mostrarAviso(aviso, 'Tu contraseña quedó actualizada.', 'exito');
  } catch (error) {
    if (error.codigo === 'VALIDATION_ERROR' && error.detalles) {
      for (const [campo, mensajes] of Object.entries(error.detalles)) {
        marcarError(form, campo, mensajes.join(' '));
      }
    } else {
      mostrarAviso(aviso, error.message);
    }
  } finally {
    btnPassword.disabled = false;
    btnPassword.textContent = 'Actualizar contraseña';
  }
});

nueva.addEventListener('input', () => {
  actualizarRequisitos(nueva.value, requisitos);
});

btnDescargar.addEventListener('click', async () => {
  btnDescargar.disabled = true;
  btnDescargar.textContent = 'Preparando…';

  try {
    const me = await api('/api/auth/me');
    const datos = {
      generado: new Date().toISOString(),
      usuario: me.data.usuario
    };

    if (me.data.usuario.rol === 'ciudadano') {
      const reportes = await api('/api/reportes/mios?limit=100');
      datos.reportes = reportes.data.reportes;
    }

    const blob = new Blob([JSON.stringify(datos, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = `reportamx-mis-datos-${Date.now()}.json`;
    document.body.append(enlace);
    enlace.click();
    enlace.remove();
    URL.revokeObjectURL(url);

    mostrarAviso(aviso, 'Descarga preparada.', 'exito');
  } catch (error) {
    mostrarAviso(aviso, error.message ?? 'No pudimos preparar la descarga.');
  } finally {
    btnDescargar.disabled = false;
    btnDescargar.textContent = 'Descargar mis datos';
  }
});

btnCerrarSesion.addEventListener('click', async () => {
  btnCerrarSesion.disabled = true;

  try {
    await api('/api/auth/logout', { metodo: 'POST' });
  } catch {
  }

  window.location.replace('/login.html');
});

configurarOjos();

usuarioActual = await iniciarPanel({ avisoId: 'aviso' });

if (usuarioActual) {
  pintarPerfil(usuarioActual);
}
